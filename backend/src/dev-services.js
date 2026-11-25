import { spawn } from 'node:child_process';

if (!process.env.DATABASE_URL) {
  console.error('O servidor PostgreSQL local não informou DATABASE_URL.');
  process.exit(1);
}

process.env.JWT_SECRET ||= 'local-only-livraria-paraiba-secret';
process.env.PG_POOL_MAX = '1';
process.env.FRONTEND_ORIGINS ||= 'http://localhost:5173';
process.env.ADMIN_NAME ||= 'Administrador';
process.env.ADMIN_EMAIL ||= 'admin@livraria.local';
process.env.ADMIN_PASSWORD ||= 'ParaibaDev123!';

const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error('Não foi possível localizar o npm para iniciar a aplicação.');
const options = { cwd: process.cwd(), env: process.env, stdio: 'inherit' };

function run(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [npmCli, ...args], options);
    child.once('error', reject);
    child.once('exit', (code) => resolve(code ?? 1));
  });
}

const initialized = await run(['run', 'db:init']);
if (initialized !== 0) process.exit(initialized);

const api = spawn(process.execPath, ['--watch', 'src/server.js'], options);
const frontend = spawn(process.execPath, [npmCli, '--prefix', '../frontend', 'run', 'dev'], options);
let shuttingDown = false;

function stop(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  api.kill('SIGTERM');
  frontend.kill('SIGTERM');
  process.exitCode = code;
}

api.once('error', (error) => { console.error(error.message); stop(1); });
frontend.once('error', (error) => { console.error(error.message); stop(1); });
api.once('exit', (code) => { if (!shuttingDown) stop(code ?? 1); });
frontend.once('exit', (code) => { if (!shuttingDown) stop(code ?? 1); });
process.once('SIGINT', () => stop(0));
process.once('SIGTERM', () => stop(0));
