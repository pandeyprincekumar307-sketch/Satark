import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

for (const directory of ['server', 'client']) {
  const result = spawnSync(process.execPath, ['node_modules/vitest/vitest.mjs', 'run'], {
    cwd: fileURLToPath(new URL(`../${directory}/`, import.meta.url)),
    stdio: 'inherit'
  });
  if (result.error) console.error(result.error.message);
  if (result.status !== 0) process.exit(result.status || 1);
}
