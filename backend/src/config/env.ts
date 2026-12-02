import dotenv from 'dotenv';

dotenv.config();

const parseCorsOrigins = (raw: string | undefined): string[] => {
  if (!raw) return ['http://localhost:5173'];
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@localhost:5432/todo_app',
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN),
};
