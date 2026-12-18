import { stableFor } from './promote.mjs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const stable = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

function compare(a, b) {
  const left = stable.exec(a);
  const right = stable.exec(b);
  for (let i = 1; i <= 3; i++) {
    const diff = BigInt(left[i]) - BigInt(right[i]);
    if (diff) return diff > 0n ? 1 : -1;
  }
  return 0;
}

export function validate(tag, tags, published, skipped = []) {
  const versions = tags.filter(t => stable.test(t)).sort(compare);
  if (!stable.test(tag) || versions.at(-1) !== tag) throw Error('Invalid, missing or stale release tag');
  const previous = published.filter(t => stable.test(t)).sort(compare).at(-1);
  if (previous && (!versions.includes(previous) || compare(previous, tag) >= 0)) {
    throw Error('Published release missing its tag, duplicated or newer');
  }
  const gaps = versions.slice(previous ? versions.indexOf(previous) + 1 : 0, -1);
  if (skipped.length !== gaps.length || gaps.some(t => !skipped.includes(t))) {
    throw Error('Review unpublished tags before proceeding: ' + gaps.join(', '));
  }
  return previous;
}

export function notes(text, number) {
  const sections = text.replaceAll('\r\n', '\n').split(/^##[ \t]+/m).slice(1)
    .filter(section => [number, '[' + number + ']'].includes(section.split(/\s/, 1)[0]));
  if (sections.length !== 1) throw Error('Expected one changelog section');
  const skipped = [];
  const body = sections[0].split('\n').slice(1).join('\n')
    .replace(/^<!-- supersedes-unpublished: (\S+) -->[ \t]*\n?/gm, (_, tag) => {
      skipped.push(tag);
      return '';
    });
  if (!/^[^#\s]/m.test(body)) throw Error('Missing release notes');
  return { body, skipped };
}

function execute(...args) {
  return execFileSync(args[0], args.slice(1), { encoding: 'utf8' }).trim();
}

export function prepare(env, run = execute, root = process.cwd()) {
  const { GITHUB_REF_NAME: source, GITHUB_REPOSITORY: repo, RUNNER_TEMP: temp } = env;
  const tag = stable.test(source) ? source : stableFor(source);
  if (!stable.test(tag)) throw Error('Invalid stable tag');
  const ref = 'refs/tags/' + source;
  if (run('git', 'rev-parse', ref + '^{commit}') !== run('git', 'rev-parse', 'HEAD')) {
    throw Error('Checkout differs from the tagged revision');
  }
  run('git', 'merge-base', '--is-ancestor', 'HEAD', 'refs/remotes/origin/main');
  if (run('git', 'cat-file', '-t', ref) !== 'tag') throw Error('Expected an annotated release tag');
  const { body, skipped } = notes(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'), tag.slice(1));
  const releases = run('gh', 'api', '--paginate', 'repos/{owner}/{repo}/releases?per_page=100',
    '--jq', '.[] | select(.draft == false and .prerelease == false) | .tag_name');
  const tags = run('git', 'tag').split('\n');
  if (source !== tag) {
    if (tags.includes(tag)) throw Error('Stable version already reserved');
    tags.push(tag);
  }
  const previous = validate(tag, tags, releases.split('\n'), skipped);
  if (previous) run('git', 'merge-base', '--is-ancestor', 'refs/tags/' + previous + '^{commit}', 'HEAD');

  const sums = ['install.sh', 'install.ps1'].map(name =>
    createHash('sha256').update(readFileSync(join(root, name))).digest('hex') + '  ' + name + '\n'
  ).join('');
  let text = body.trimEnd() + '\n\n### Verification\n\n';
  text += 'The tagged commit passed static validation, POSIX tests on Ubuntu and macOS, ';
  text += 'and Windows tests (aggregated by `verify`).\n\n';
  text += 'Installer SHA-256 checksums\n\n```text\n' + sums + '```\n';
  if (previous) text += '\n[Full changelog](https://github.com/' + repo + '/compare/' + previous + '...' + tag + ')\n';
  writeFileSync(join(root, 'SHA256SUMS'), sums);
  writeFileSync(join(temp, 'notes.md'), text);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) prepare(process.env);
