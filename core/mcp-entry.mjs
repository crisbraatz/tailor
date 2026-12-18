// A managed name alone never grants permission to replace a user's configuration.
import fs from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const [home, action, file, format, server, managed] = process.argv.slice(2);
const hash = data => createHash('sha256').update(data).digest('hex');
const record = join(home, 'mcp-hashes', hash(JSON.stringify([file, format, server])));
const read = path => fs.existsSync(path) ? fs.readFileSync(path, 'utf8') : '';
function write(path, text) {
  fs.mkdirSync(dirname(path), { recursive: true });
  const temp = path + '.' + randomUUID();
  try {
    fs.writeFileSync(temp, text, { flag: 'wx', mode: 0o600 });
    fs.renameSync(temp, path);
  } finally { fs.rmSync(temp, { force: true }); }
}
function protect(value) {
  if (value !== undefined && (managed !== '1' || read(record) !== hash(value))) {
    console.error('Preserving customized MCP entry in ' + file);
    process.exit(2);
  }
}
function object(value) {
  if (!value || Array.isArray(value) || typeof value !== 'object') throw Error('Expected a configuration object');
  return value;
}
function apply() {
  const source = read(file);
  const remove = action === 'remove';
  if (remove && !source) return;
  if (fs.existsSync(file) && !fs.lstatSync(file).isFile()) throw Error('Expected a regular configuration file');
  const spec = JSON.parse(read(fileURLToPath(new URL('../mcp.json', import.meta.url)))).servers[server];
  const { command, args } = remove ? {} : spec;
  let output, fingerprint;
  if (format === 'toml-mcp_servers') {
    const begin = '# >>> tailor mcp ' + server + ' >>>';
    const end = '# <<< tailor mcp ' + server + ' <<<';
    const start = source.indexOf(begin);
    const stop = source.indexOf(end);
    if (start < 0 && stop < 0) {
      if (remove) return;
      if (source.split(/\r?\n/).some(line => line.includes('mcp_servers') && line.includes(server))) process.exit(2);
    } else if (start < 0 || stop < start || source.lastIndexOf(begin) !== start || source.lastIndexOf(end) !== stop) {
      throw Error('Invalid MCP markers');
    }
    const previous = start < 0 ? undefined : source.slice(start, stop + end.length);
    protect(previous);
    if (previous && source.slice(stop + end.length).trim() && !source.slice(stop + end.length).trim().startsWith('[')) process.exit(2);
    fingerprint = [begin, '[mcp_servers.' + server + ']', 'command = ' + JSON.stringify(command),
      'args = ' + JSON.stringify(args), end].join('\n');
    output = previous ? source.replace(previous, () => remove ? '' : fingerprint)
      : source + (source && !source.endsWith('\n') ? '\n' : '') + fingerprint + '\n';
  } else {
    const data = object(JSON.parse(source.replace(/^\uFEFF/, '') || '{}'));
    const open = format === 'json-opencode';
    const entries = object(open ? (object(data.mcp ??= {}).servers ??= {}) : (data.mcpServers ??= {}));
    if (remove && !Object.hasOwn(entries, server)) return;
    protect(JSON.stringify(entries[server]));
    if (remove) delete entries[server];
    else entries[server] = open ? { type: 'local', command: [command, ...args] }
      : format === 'json-mcpServers-stdio' ? { type: 'stdio', command, args } : { command, args };
    fingerprint = JSON.stringify(entries[server]);
    output = JSON.stringify(data, null, 2) + '\n';
  }
  if (read(file) !== source) throw Error('Configuration changed during sync');
  if (source !== output) write(file, output);
  if (remove) fs.rmSync(record, { force: true });
  else write(record, hash(fingerprint));
}
try { apply(); }
catch { console.error('Could not synchronize MCP configuration: ' + file); process.exitCode = 3; }
