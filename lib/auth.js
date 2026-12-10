import { createClient } from "@/lib/supabase/server";

export async function getAuthClaims() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  return data.claims;
}

export async function getCurrentRole() {
  const claims = await getAuthClaims();
  return claims?.app_metadata?.role || null;
}

// Проверяет только факт входа в систему.
export async function isAdmin() {
  return Boolean(await getAuthClaims());
}

export function canManageEntity(role, entity) {
  if (role === "school_admin") return true;
  if (role === "school_teacher") return entity === "grades" || entity === "attendance";
  return false;
}
