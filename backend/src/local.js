import { mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

const dataDir = './data/local-postgres';
await mkdir(resolve('data'), { recursive: true });
const args = [`--db=${dataDir}`, '--port=55432', '--run="node src/dev-services.js"', '--include-database-url'];
const command = process.platform === 'win32' ? 'pglite-server.cmd' : 'pglite-server';
const server = spawn(command, args, { stdio: 'inherit', shell: process.platform === 'win32' });
server.once('error', (error) => { console.error(`Não foi possível iniciar o PostgreSQL local: ${error.message}`); process.exitCode = 1; });
server.once('exit', (code) => { process.exitCode = code ?? 1; });
process.once('SIGINT', () => server.kill('SIGINT'));
process.once('SIGTERM', () => server.kill('SIGTERM'));
