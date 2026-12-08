import pg from "pg";

const { Pool } = pg;
const globalForPg = globalThis;

export function getPool() {
  if (!process.env.DB_URL) throw new Error("Не задана переменная DB_URL.");
  if (!globalForPg.schoolPool) {
    globalForPg.schoolPool = new Pool({
      connectionString: process.env.DB_URL,
      ssl: process.env.DB_URL.includes("sslmode=require") || process.env.DB_SSLMODE === "require"
        ? { rejectUnauthorized: false }
        : undefined,
      max: 5,
      idleTimeoutMillis: 30000
    });
  }
  return globalForPg.schoolPool;
}

export async function query(text, values = []) {
  const pool = getPool();
  return pool.query(text, values);
}
