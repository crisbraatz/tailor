// Read-only Git facts for Tailor commands. No hosting API, fetch or working-tree edits.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

function git(...args) {
  return execFileSync('git', ['--no-optional-locks', ...args], {
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
    maxBuffer: 16 * 1024 * 1024, timeout: 30000,
  }).trimEnd();
}

function paths(...args) {
  return git(...args, '-z').split('\0').filter(Boolean);
}

function branchName(name) {
  if (!name || name.startsWith('-') || name === 'HEAD') throw Error('Invalid branch');
  git('check-ref-format', 'refs/heads/' + name);
  return name;
}

function inspect(repository) {
  const branch = git('branch', '--show-current');
  const operations = ['MERGE_HEAD', 'REBASE_HEAD', 'rebase-merge', 'rebase-apply',
    'CHERRY_PICK_HEAD', 'REVERT_HEAD', 'sequencer', 'BISECT_START'].filter(
    name => existsSync(git('rev-parse', '--git-path', name)));
  const conflicts = paths('diff', '--name-only', '--diff-filter=U');
  if (!branch || operations.length || conflicts.length) {
    throw Error('Resolve detached HEAD, pending operations or conflicts before editing');
  }
  let fallback;
  if (!repository.baseBranch && !repository.defaultBranch) {
    const remotes = git('remote').split('\n').filter(Boolean);
    const remote = repository.remote ?? (remotes.length === 1 ? remotes[0] : null);
    if (remote && remotes.includes(remote)) {
      const ref = 'refs/remotes/' + remote + '/';
      fallback = git('for-each-ref', '--format=%(symref)', ref + 'HEAD').slice(ref.length);
    }
  }
  const base = branchName(repository.baseBranch ?? repository.defaultBranch ?? (fallback || branch));
  return {
    branch, base, head: git('for-each-ref', '--format=%(refname)%09%(objectname)', 'refs/heads/' + branch)
      .split('\n').find(line => line.startsWith('refs/heads/' + branch + '\t'))?.split('\t')[1] ?? null,
    staged: paths('diff', '--cached', '--no-renames', '--name-only'),
    changed: paths('diff', '--no-renames', '--name-only'),
    untracked: paths('ls-files', '--others', '--exclude-standard'),
  };
}

function checkSave(facts, allowed) {
  const scope = new Set(allowed);
  for (const path of facts.staged) {
    if (!scope.has(path) || /^\.tailor\/(session|skills\/local)\//.test(path)) {
      throw Error('Unexpected staged path: ' + JSON.stringify(path));
    }
  }
  return facts.staged.length ? 'review' : 'unchanged';
}

function release(prefix, remote) {
  if (!/^(?:[a-z0-9][a-z0-9-]*-)?v$/.test(prefix)) throw Error('Expected v or a product prefix ending in -v');
  const tags = new Map();
  function collect(lines, remoteOnly) {
    for (const line of lines.split('\n').filter(Boolean)) {
      const [oid, ref] = line.split('\t');
      const tag = ref.slice('refs/tags/'.length);
      if (!tag.startsWith(prefix)) continue;
      const value = tag.slice(prefix.length);
      if (!/^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/.test(value)) continue;
      if (tags.has(tag) && tags.get(tag).oid !== oid) throw Error('Conflicting tag: ' + tag);
      tags.set(tag, { oid, remote: remoteOnly, parts: value.split('.').map(BigInt) });
    }
  }
  collect(git('for-each-ref', '--format=%(objectname)%09%(refname)', 'refs/tags/'), false);
  if (remote) {
    if (!git('remote').split('\n').includes(remote)) throw Error('Select a configured remote');
    collect(git('ls-remote', '--tags', '--refs', '--', remote), true);
    if ([...tags.values()].some(t => !t.remote)) throw Error('Reconcile local-only stable tags with the remote');
  } else if (git('remote')) throw Error('Specify the primary remote');
  const [tag] = [...tags.keys()].sort((a, b) => {
    for (let i = 0; i < 3; i++) {
      const diff = tags.get(b).parts[i] - tags.get(a).parts[i];
      if (diff) return diff > 0n ? 1 : -1;
    }
    return 0;
  });
  if (!tag) return { tag: null };
  const commit = git('rev-parse', '--verify', tags.get(tag).oid + '^{commit}');
  git('merge-base', '--is-ancestor', commit, 'HEAD');
  const [major, minor, patch] = tags.get(tag).parts;
  return { tag, commit, range: commit + '..HEAD',
    patch: prefix + [major, minor, patch + 1n].join('.'),
    minor: prefix + [major, minor + 1n, 0].join('.'), major: prefix + [major + 1n, 0, 0].join('.') };
}

try {
  if (git('rev-parse', '--show-prefix') || git('rev-parse', '--is-inside-work-tree') !== 'true') {
    throw Error('Run from the project Git root');
  }
  const [mode, ...args] = process.argv.slice(2);
  let result;
  if (mode === 'release') result = release(...args);
  else if (mode === 'inspect' || mode === 'check-save') {
    const path = '.tailor/state.json';
    const state = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {};
    const facts = inspect(state.repository ?? {});
    result = mode === 'inspect' ? facts : checkSave(facts, args);
  } else throw Error('Expected inspect, check-save <paths...> or release <prefix> [remote]');
  console.log(JSON.stringify(result));
} catch (error) {
  // Git errors may include authenticated URLs.
  console.error(error.cmd ? 'Git evidence unavailable. Check refs, history, remote and access.' : error.message);
  process.exitCode = 1;
}
