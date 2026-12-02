import pg from 'pg';
import { env } from '../config/env.js';

const { Pool, types } = pg;

// Preserve PostgreSQL DATE (OID 1082) as a plain 'YYYY-MM-DD' string
// so timezone offsets never shift due dates by a day.
types.setTypeParser(1082, (value: string) => value);

const shouldUseSsl =
  env.databaseUrl.includes('sslmode=require') ||
  (env.nodeEnv === 'production' && !env.databaseUrl.includes('localhost'));

export const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: shouldUseSsl ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

export async function checkDbConnection(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
  } finally {
    client.release();
  }
}
