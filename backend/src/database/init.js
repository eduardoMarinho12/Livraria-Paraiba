import dotenv from 'dotenv';
dotenv.config({ path: new URL('../../.env', import.meta.url) });
import { readFile } from 'node:fs/promises';
import { pool } from './db.js';
import bcrypt from 'bcryptjs';
try {
  const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
  await pool.query(schema);
  const categories = ['Ação','Aventura','Romance','Fantasia','Ficção científica','Terror','Suspense','Outros'];
  for (const name of categories) await pool.query('INSERT INTO categorias(nome) VALUES($1) ON CONFLICT(nome) DO NOTHING', [name]);
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && process.env.ADMIN_NAME) {
    const { rows } = await pool.query("SELECT id FROM usuarios WHERE tipo_usuario='administrador' LIMIT 1");
    if (!rows.length) {
      const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
      await pool.query("INSERT INTO usuarios(nome,email,senha,tipo_usuario) VALUES($1,$2,$3,'administrador') ON CONFLICT(email) DO NOTHING", [process.env.ADMIN_NAME, process.env.ADMIN_EMAIL.toLowerCase(), hash]);
      console.log('Administrador inicial criado.');
    }
  }
  console.log('Esquema e categorias inicializados; nenhum produto de exemplo foi criado.');
} catch (error) { console.error('Falha ao inicializar banco:', error.message); process.exitCode = 1; }
finally { await pool.end(); }
