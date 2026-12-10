import pg from "pg";
import { createClient } from "@/lib/supabase/server";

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

// Каждый запрос выполняется от имени authenticated с JWT текущего пользователя.
// Это заставляет PostgreSQL применять RLS-политики Supabase, даже при серверном DB_URL.
export async function query(text, values = []) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (error || !claims?.sub) {
    throw new Error("Для выполнения запроса необходимо войти в систему.");
  }

  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query("SET LOCAL ROLE authenticated");
    await client.query("SELECT set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]);
    await client.query("SELECT set_config('request.jwt.claim.sub', $1, true)", [String(claims.sub)]);
    await client.query("SELECT set_config('request.jwt.claim.role', 'authenticated', true)");
    const result = await client.query(text, values);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
