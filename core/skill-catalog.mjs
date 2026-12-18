// Local technology skills only. Keep schema 1 readable by older sessions.
import * as fs from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve, sep } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { setTimeout as wait } from 'node:timers/promises';

const licenses = new Set('MIT Apache-2.0 BSD-2-Clause BSD-3-Clause ISC CC-BY-4.0 CC-BY-SA-4.0 MPL-2.0 Unlicense 0BSD'.split(' '));
const options = {
  put: 'compatible-versions source-url revision license generated generated-from-url generated-from-version skill-format category freshness-days verified-at source-dir',
  resolve: 'freshness-days offline',
  copy: 'dest allow-stale',
  touch: 'verified-at',
  list: '',
};
function check(ok, reason) {
  if (!ok) throw Error(reason);
}
function timestamp(value) {
  check(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(value) && Number.isFinite(Date.parse(value)), 'Expected UTC timestamp');
  return Date.parse(value);
}
function days(value) {
  const n = Number(value ?? 30);
  check(Number.isSafeInteger(n) && n >= 0, 'Invalid freshness days');
  return n;
}
function directory(path) {
  check(fs.lstatSync(path).isDirectory(), 'Expected a directory without symlinks: ' + path);
}
function metadata(path) {
  check(fs.lstatSync(path).isFile(), 'Expected regular entry.json');
  return JSON.parse(fs.readFileSync(path, 'utf8'));
}
function manifest(root, generated, copy) {
  const files = {};
  function scan(dir, prefix) {
    directory(dir);
    for (const name of fs.readdirSync(dir).sort()) {
      const file = join(dir, name);
      const key = prefix + name;
      check(!name.startsWith('.') && !name.includes('\\'), 'Hidden or invalid path excluded: ' + key);
      check(!['idioms.md', 'formatter', 'analyzers'].includes(key), 'Style artifact excluded: ' + key);
      const stat = fs.lstatSync(file);
      if (stat.isDirectory()) {
        scan(file, key + '/');
        continue;
      }
      check(stat.isFile(), 'Links and special files excluded: ' + key);
      const data = fs.readFileSync(file);
      check(!(stat.mode & 0o111) && !data.includes(0) && !data.toString().startsWith('#!') &&
        !/\.(exe|dll|bat|cmd|sh|ps1|py|m?js|wasm|jar|zip)$/i.test(name), 'Executable or binary excluded: ' + key);
      check(!/^(idioms\.md|formatter|analyzers|eslint\.config\..+|prettier\.config\..+)$/i.test(name), 'Style artifact excluded: ' + key);
      check(!/\.pem$|\.key$|credentials|\.env$/i.test(name) &&
        !/BEGIN [A-Z ]*PRIVATE KEY|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9]{20,}/.test(data),
        'Potential secret excluded: ' + key);
      if (generated && key === 'SKILL.md') check(/^## References\r?$/m.test(data), 'Missing ## References');
      Object.defineProperty(files, key, { enumerable: true, value: createHash('sha256').update(data).digest('hex') });
      if (copy) {
        fs.mkdirSync(dirname(join(copy, key)), { recursive: true });
        fs.writeFileSync(join(copy, key), data, { flag: 'wx', mode: stat.mode & 0o777 });
      }
    }
  }
  scan(root, '');
  check(files['SKILL.md'] && files['SOURCE.md'], 'Missing SKILL.md or SOURCE.md');
  return { algorithm: 'sha256', files };
}

function stageFor(target) {
  return join(dirname(target), '.tailor-stage-' + basename(target));
}

function recover(target) {
  const stage = stageFor(target);
  if (!fs.existsSync(stage)) return;
  directory(stage);
  const prior = join(stage, 'previous');
  if (!fs.existsSync(target) && fs.existsSync(prior)) {
    directory(prior);
    fs.renameSync(prior, target);
  }
  fs.rmSync(stage, { recursive: true });
}

// The token is unique even when the OS reuses a PID. Never unlink another owner's token.
async function acquire(lock) {
  const token = process.pid + '-' + randomUUID();
  const pending = lock + '-' + token;
  fs.mkdirSync(pending);
  fs.writeFileSync(join(pending, token), '');
  try {
    for (let retry = 0; retry < 100; retry++) {
      try {
        fs.renameSync(pending, lock);
        return () => {
          fs.unlinkSync(join(lock, token));
          try { fs.rmdirSync(lock); } catch (e) {
            if (!['ENOENT', 'ENOTEMPTY', 'EEXIST'].includes(e.code)) throw e;
          }
        };
      } catch (e) {
        if (!['EEXIST', 'ENOTEMPTY', 'EPERM', 'EACCES'].includes(e.code)) throw e;
      }
      try {
        directory(lock);
        const [owner] = fs.readdirSync(lock);
        if (!owner) fs.rmdirSync(lock);
        else if (/^\d+-[a-f0-9-]{36}$/.test(owner)) {
          try { process.kill(Number(owner.split('-')[0]), 0); }
          catch (e) {
            if (e.code === 'ESRCH') fs.unlinkSync(join(lock, owner));
          }
        }
      } catch (e) {
        if (!['ENOENT', 'ENOTEMPTY', 'EEXIST'].includes(e.code)) throw e;
      }
      await wait(50);
    }
    throw Error('Catalog busy. Retry after the current operation finishes.');
  } finally { fs.rmSync(pending, { force: true, recursive: true }); }
}

// Stage on the same volume. Restore the prior directory if promotion fails.
function replace(target, populate) {
  const parent = dirname(target);
  fs.mkdirSync(parent, { recursive: true });
  const stage = stageFor(target);
  recover(target);
  const backup = join(stage, 'previous');
  const next = join(stage, 'next');
  fs.mkdirSync(next, { recursive: true });
  let restore = false;
  try {
    populate(next);
    if (fs.existsSync(target)) {
      directory(target);
      fs.renameSync(target, backup);
      restore = true;
    }
    fs.renameSync(next, target);
    restore = false;
  } finally {
    if (restore) fs.renameSync(backup, target);
    fs.rmSync(stage, { recursive: true, force: true });
  }
}

function list(dir, depth = 0) {
  if (!fs.existsSync(dir)) return [];
  directory(dir);
  if (depth === 3) {
    const { owner, technology, versionLine, revision, license, generated, lastVerifiedAt } = metadata(join(dir, 'entry.json'));
    return [{ owner, technology, versionLine, revision, license, generated, lastVerifiedAt }];
  }
  return fs.readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith('.'))
    .flatMap(d => list(join(dir, d.name), depth + 1));
}

async function main([command, ...args]) {
  check(Object.hasOwn(options, command), 'Expected put, resolve, copy, touch or list');
  const names = ['catalog', ...(command === 'list' ? [] : ['owner', 'technology', 'version-line']), ...options[command].split(' ').filter(Boolean)];
  const { values: v } = parseArgs({ args, options: Object.fromEntries(names.map(k =>
    [k, { type: ['offline', 'allow-stale'].includes(k) ? 'boolean' : 'string' }])) });
  const home = process.env.TAILOR_HOME || join(homedir(), '.tailor');
  const root = resolve(v.catalog || process.env.TAILOR_SKILL_CATALOG || join(home, 'skill-catalog'));
  const entries = join(root, 'entries');

  const locks = join(root, '.locks');
  fs.mkdirSync(locks, { recursive: true });
  directory(locks);
  const release = await acquire(join(locks, 'catalog.lock'));
  try {
    if (command === 'list') return list(entries);
    const { owner, technology, 'version-line': versionLine } = v;
    const keys = [owner, technology, versionLine];
    for (const key of keys) check(key && /^[\w-][\w.-]*$/.test(key) && !key.includes('..'), 'Invalid catalog key');
    const target = join(entries, ...keys);
    const entryPath = join(target, 'entry.json');
    const skillDir = join(target, 'skill');
    const now = process.env.TAILOR_CATALOG_NOW || new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
    const lastVerifiedAt = v['verified-at'] || now;
    timestamp(lastVerifiedAt);
    for (const dir of [entries, join(entries, owner), dirname(target), target]) {
      if (fs.existsSync(dir)) directory(dir);
    }
    recover(target);
    if (command === 'put') {
      const { license, revision, 'source-url': sourceUrl, 'source-dir': src } = v;
      check(!v.category || v.category === 'tech', 'Non-technology category excluded');
      check(licenses.has(license), 'License outside open-license allow-list');
      check(src && revision && sourceUrl && ['true', 'false'].includes(v.generated), 'Missing source, revision or generated flag');
      for (const url of [sourceUrl, v['generated-from-url']].filter(Boolean)) {
        const parsed = new URL(url);
        check(parsed.protocol === 'https:' && !parsed.username && !parsed.password &&
          !/[?&](token|access_token|key|signature|password)=/i.test(url), 'Unsafe source URL');
      }
      const generated = v.generated === 'true';
      const entry = {
        schemaVersion: 1, owner, technology, versionLine, compatibleVersions: v['compatible-versions'] || versionLine,
        sourceUrl, revision, skillFormat: v['skill-format'] || 'agent-skill-v1', license, generated,
        generatedFrom: generated ? { url: v['generated-from-url'] || sourceUrl, docVersion: v['generated-from-version'] || revision } : null,
        lastVerifiedAt, freshnessDays: days(v['freshness-days']),
      };
      replace(target, stage => {
        entry.integrity = manifest(src, generated, join(stage, 'skill'));
        fs.writeFileSync(join(stage, 'entry.json'), JSON.stringify(entry, null, 2) + '\n');
      });
      return entry;
    }
    if (!fs.existsSync(target)) {
      process.exitCode = 1;
      return { status: 'miss', entryPath: null, skillDir: null };
    }
    let entry, age;
    try {
      entry = metadata(entryPath);
      check(entry.schemaVersion === 1 && licenses.has(entry.license) && entry.owner === owner &&
        entry.technology === technology && entry.versionLine === versionLine, 'Invalid metadata');
      check(isDeepStrictEqual(manifest(skillDir, entry.generated), entry.integrity), 'SHA-256 manifest mismatch');
      age = Math.max(0, timestamp(now) - timestamp(entry.lastVerifiedAt)) / 86400000;
      days(entry.freshnessDays);
    } catch (err) {
      process.exitCode = 2;
      return { status: 'corrupt', reason: err.message, entryPath: target, skillDir: null };
    }
    if (command === 'touch') {
      entry.lastVerifiedAt = lastVerifiedAt;
      const tmp = join(locks, 'entry.json');
      fs.writeFileSync(tmp, JSON.stringify(entry, null, 2) + '\n');
      fs.renameSync(tmp, entryPath);
      return entry;
    }
    const stale = age > days(v['freshness-days'] ?? entry.freshnessDays);
    const status = !stale ? 'fresh' : v.offline ? 'stale-offline' : 'stale';
    if (command === 'copy') {
      check(!stale || v['allow-stale'], 'Catalog entry is stale');
      check(v.dest && !['.', '..'].includes(basename(v.dest)), 'Expected a skill destination');
      const dest = resolve(v.dest);
      check(![root, process.cwd(), homedir()].some(p => p === dest || p.startsWith(dest + sep)) &&
        !dest.startsWith(root + sep) && dirname(dest) !== dest, 'Unsafe destination');
      const tech = dirname(dest);
      const skills = dirname(tech);
      const memory = dirname(skills);
      check(basename(memory) === '.tailor' && basename(skills) === 'skills' && basename(tech) === 'tech' &&
        /^[\w-][\w.-]*$/.test(basename(dest)), 'Expected .tailor/skills/tech/<skill>');
      for (const path of [memory, skills, tech, dest]) {
        if (fs.lstatSync(path, { throwIfNoEntry: false })) directory(path);
      }
      replace(dest, stage => check(isDeepStrictEqual(manifest(skillDir, entry.generated, stage), entry.integrity), 'Changed during copy'));
    }
    const disclosure = status === 'stale-offline'
      ? 'Using local pin checked on ' + entry.lastVerifiedAt + '; upstream freshness could not be verified offline.' : null;
    return { status, ageDays: Math.floor(age), entryPath, skillDir, disclosure, entry };
  } finally {
    release();
  }
}

try { console.log(JSON.stringify(await main(process.argv.slice(2)))); }
catch (error) { console.error(error.message); process.exitCode = 1; }
