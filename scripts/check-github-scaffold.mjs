import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parseDocument, visit, isScalar } from 'yaml';

const [, , root, target] = process.argv;
const { repository } = JSON.parse(readFileSync(join(root, '.tailor/state.json'), 'utf8'));
const required = repository.protection?.requiredChecks ?? [];
const errors = [];
let found = false;

function targets(events, event) {
  if (!Object.hasOwn(events, event)) return false;
  const filters = events[event] ?? {};
  if (filters.tags && !filters.branches) return false;
  return (filters.branches ?? [target]).includes(target) &&
    !filters['branches-ignore']?.includes(target);
}

const dir = join(root, '.github/workflows');
for (const name of readdirSync(dir).filter(file => /\.ya?ml$/.test(file))) {
  const doc = parseDocument(readFileSync(join(dir, name), 'utf8'));
  if (doc.errors.length) throw doc.errors[0];
  const workflow = doc.toJS({ maxAliasCount: 0 });
  const on = workflow.on;
  const events = typeof on === 'string' || Array.isArray(on)
    ? Object.fromEntries([on].flat().map(event => [event, null])) : on;
  const jobs = Object.entries(workflow.jobs);
  if (targets(events, 'push') && targets(events, 'pull_request')) {
    found ||= !required.includes('verify') || jobs.some(([id, job]) => (job.name ?? id) === 'verify');
  }

  visit(doc, {
    Pair(_, { key, value }) {
      if (!isScalar(value) || typeof value.value !== 'string') return;
      const ref = value.value;
      const comment = value.comment ?? '';
      if (/^\s*exception:\s*\S/.test(comment)) return;
      if (['image', 'container'].includes(key.value) ||
          (key.value === 'uses' && ref.startsWith('docker://'))) {
        if (!/@sha256:[a-f0-9]{64}$/.test(ref)) errors.push(name + ': unpinned container image');
      } else if (key.value === 'uses' && !ref.startsWith('./')) {
        if (!/@[a-f0-9]{40}$/.test(ref)) errors.push(name + ': unpinned GitHub Action');
        else if (!/^\s*v?\d/.test(comment)) console.warn(name + ': pinned Action lacks a version comment');
      }
    },
  });

  if (!('pull_request' in events || 'pull_request_target' in events || targets(events, 'push'))) continue;
  if (/\bsecrets\b/i.test(JSON.stringify(workflow.env))) errors.push(name + ': validation must be credential-free');
  for (const [id, job] of jobs) {
    const guard = String(job.if ?? '').trim().replace(/^\$\{\{\s*|\s*\}\}$/g, '');
    if (/^github\.event_name\s*==\s*'push'\s*&&\s*github\.ref_type\s*==\s*'tag'$/.test(guard)) continue;
    const permissions = job.permissions ?? workflow.permissions;
    if (permissions?.contents !== 'read' || Object.values(permissions).some(v => !['read', 'none'].includes(v))) {
      errors.push(name + ': ' + id + ' needs read-only permissions');
    }
    if ('secrets' in job || /\bsecrets\s*[.\[]/i.test(JSON.stringify(job))) {
      errors.push(name + ': ' + id + ' must be credential-free');
    }
  }
}
const field = repository.baseBranch ? 'baseBranch' : 'defaultBranch';
if (!found) errors.push("Missing push and PR validation result for " + field + " '" + target + "'");
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
}
