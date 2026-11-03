import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const children = [];
let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) child.kill();
}

for (const [directory, entry] of [
  ['server', 'index.js'],
  ['client', 'node_modules/vite/bin/vite.js']
]) {
  const child = spawn(process.execPath, [entry], { cwd: `${root}/${directory}`, stdio: 'inherit' });
  children.push(child);
  child.on('error', error => {
    console.error(`Could not start ${directory}: ${error.message}`);
    stop(1);
  });
  child.on('exit', code => { if (!stopping) stop(code || 1); });
}
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
