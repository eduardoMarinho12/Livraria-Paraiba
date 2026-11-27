import { spawn } from 'node:child_process';
import { access } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

async function exists(path) {
  try { await access(path); return true; } catch { return false; }
}

async function installIfNeeded(folder, executable) {
  const dir = resolve(root, folder);
  const bin = process.platform === 'win32' ? `${executable}.cmd` : executable;
  if (await exists(resolve(dir, 'node_modules', '.bin', bin))) return;
  console.log(`Preparando dependências de ${folder}; o download pode levar alguns minutos...`);
  await new Promise((resolvePromise, reject) => {
    const child = spawn(npm, ['install', '--no-audit', '--no-fund'], { cwd: dir, stdio: 'inherit', shell: process.platform === 'win32' });
    child.once('error', reject);
    child.once('exit', (code) => code === 0 ? resolvePromise() : reject(new Error(`A instalação das dependências de ${folder} falhou (código ${code}).`)));
  });
}

for (const [folder, executable] of [['backend', 'pglite-server'], ['frontend', 'vite']]) await installIfNeeded(folder, executable);
console.log('Iniciando banco local, API e site...');
const child = spawn(npm, ['run', 'local'], { cwd: resolve(root, 'backend'), stdio: 'inherit', shell: process.platform === 'win32' });
child.once('error', (error) => { console.error(`Falha ao iniciar o projeto: ${error.message}`); process.exitCode = 1; });
child.once('exit', (code) => { process.exitCode = code ?? 1; });
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => child.kill(signal));
