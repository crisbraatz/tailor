import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { validate, notes, prepare } from './check-release.mjs';

const [old, failed, next] = ['v1.0.0', 'v1.0.1', 'v1.0.2'];
const tags = [old, failed, next];

test('accepts canonical stable CLI tags only', () => {
  for (const t of ['1.0', 'v1.00.0', 'v1.0.0-rc.1', 'v1.2.3+build', 'v1.2.3x']) {
    assert.throws(() => validate(t, [t], []));
  }
});

test('compares numeric components within the CLI namespace', () => {
  const versions = ['v1.10.0', 'v1.9.9', 'v2.0.0-beta', 'other-v9.0.0'];
  assert.equal(validate(versions[0], versions, versions.slice(1)), versions[1]);
});

test('rejects missing, stale and duplicate releases', () => {
  assert.equal(validate(old, [old], []), undefined);
  assert.equal(validate(next, [old, next], [old]), old);
  for (const args of [[old, tags, [next]], [next, [old], [old]], [next, tags, []],
    [next, tags, [next]], [next, [next], [old]]]) assert.throws(() => validate(...args));
});

test('requires exact acknowledgment of unpublished tags', () => {
  assert.equal(validate(next, tags, [old], [failed]), old);
  assert.equal(validate(next, tags.slice(1), [], [failed]), undefined);
  for (const gaps of [[], [old], [failed, failed], [failed, next]]) {
    assert.throws(() => validate(next, tags, [old], gaps));
  }
});

test('requires a unique nonempty section', () => {
  const body = '## [1.0.0] - date\n### Added\n- Feature\n';
  assert.equal(notes(body + '## 0.9.0\n- Old', '1.0.0').body, '### Added\n- Feature\n');
  for (const bad of ['', body.repeat(2), '## 1.0.0\n### Added\n', '## 1.0.01\n- Other',
    '## 1.0.0\n<!-- supersedes-unpublished: v0.9.0 -->']) {
    assert.throws(() => notes(bad, '1.0.0'));
  }
});

for (const first of [true, false]) {
  test(first ? 'first release omits comparison' : 'recovery compares with last publication', t => {
    const dir = mkdtempSync(join(tmpdir(), 'tailor-release-'));
    t.after(() => rmSync(dir, { recursive: true }));
    const env = { GITHUB_REF_NAME: next, GITHUB_REPOSITORY: 'owner/repo', RUNNER_TEMP: dir };
    for (const name of ['install.sh', 'install.ps1']) writeFileSync(join(dir, name), '');
    const marker = first ? '' : '<!-- supersedes-unpublished: v1.0.1 -->\n';
    writeFileSync(join(dir, 'CHANGELOG.md'), '## 1.0.2\n' + marker + '- Fixed.\n');
    const results = ['sha', 'sha', '', 'tag', first ? '' : old, first ? next : tags.join('\n')];
    if (!first) results.push('');
    prepare(env, () => results.shift(), dir);
    assert.equal(results.length, 0);
    const text = readFileSync(join(dir, 'notes.md'), 'utf8');
    const sums = readFileSync(join(dir, 'SHA256SUMS'), 'utf8');
    assert.match(sums, /^[a-f0-9]{64}  install\.sh\n[a-f0-9]{64}  install\.ps1\n$/);
    assert.ok(text.includes(sums));
    assert.match(text, /verify/);
    assert.doesNotMatch(text, /supersedes-unpublished/);
    if (first) assert.doesNotMatch(text, /compare/);
    else assert.ok(text.includes('owner/repo/compare/v1.0.0...v1.0.2'));
  });
}

import { stableFor, approved } from './promote.mjs';

test('promotion requires a successful push for the exact candidate and commit', () => {
  const rc = 'v2.2.0-rc';
  for (const suffix of ['', '.2', '.10']) assert.equal(stableFor(rc + suffix), 'v2.2.0');
  for (const suffix of ['.1', '.0', '.02', '-test']) assert.throws(() => stableFor(rc + suffix));
  const run = { headBranch: rc, event: 'push', headSha: 'abc', conclusion: 'success' };
  approved([run], rc, 'abc');
  for (const change of [{ headSha: 'def' }, { event: 'pull_request' }, { headBranch: rc + '.2' }, { conclusion: 'failure' }]) {
    assert.throws(() => approved([{ ...run, ...change }], rc, 'abc'));
  }
});
