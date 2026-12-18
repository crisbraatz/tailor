// Run locally as a maintainer. No repository credentials are passed to the RC.
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export function stableFor(candidate) {
  const match = /^(v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))-rc(?:\.(?:[2-9]|[1-9]\d+))?$/.exec(candidate);
  if (!match) throw Error('Expected vX.Y.Z-rc or vX.Y.Z-rc.N (N >= 2)');
  return match[1];
}

export function approved(runs, candidate, sha) {
  const latest = runs.find(run => run.headBranch === candidate && run.headSha === sha && run.event === 'push');
  if (latest?.conclusion !== 'success') throw Error('No successful candidate workflow for this exact commit');
}

function promote(candidate) {
  const stable = stableFor(candidate);
  const run = (tool, ...args) => execFileSync(tool, args, { encoding: 'utf8' }).trim();
  const git = (...args) => run('git', ...args);
  const sha = git('rev-parse', 'refs/tags/' + candidate + '^{commit}');
  const refs = git('ls-remote', 'origin', 'refs/heads/main', 'refs/tags/' + candidate + '^{}', 'refs/tags/' + stable);
  if (!refs.includes(sha + '\trefs/heads/main') || !refs.includes(sha + '\trefs/tags/' + candidate + '^{}') ||
      refs.split('\n').length !== 2) throw Error('Candidate drift or stable tag already exists');
  const runs = JSON.parse(run('gh', 'run', 'list', '--workflow', 'release.yml', '--commit', sha,
    '--event', 'push', '--json', 'headBranch,headSha,event,conclusion'));
  approved(runs, candidate, sha);
  git('tag', '-a', stable, sha, '-m', 'Release ' + stable + ' from ' + candidate);
  git('push', 'origin', 'refs/tags/' + stable);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) promote(process.argv[2]);
