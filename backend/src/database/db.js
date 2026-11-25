import pg from 'pg';
const { Pool } = pg;
if (!process.env.DATABASE_URL) console.error('DATABASE_URL não configurada.');
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('supabase') ? { rejectUnauthorized: false } : undefined,
  max: Number(process.env.PG_POOL_MAX) || 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});
pool.on('error', (error) => console.error('Conexão PostgreSQL ociosa falhou:', error.message));
export async function query(text, params) { return pool.query(text, params); }
