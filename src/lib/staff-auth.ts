
import "server-only";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function getStaff() {
  const supabase = await createSupabaseServerClient();

  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  const claims = claimsData?.claims;

  if (claimsError || !claims?.sub) {
    return null;
  }

  const { data: staff, error: staffError } = await supabaseAdmin
    .from("staff_profiles")
    .select("user_id, role, club_slugs")
    .eq("user_id", claims.sub)
    .eq("is_active", true)
    .maybeSingle();

  if (staffError) {
    console.error("Staff profile lookup failed:", staffError.message);
    throw new Error("Could not verify staff profile.");
  }

  if (!staff) {
    return null;
  }

  return {
    userId: staff.user_id,
    role: staff.role,
    clubSlugs: staff.club_slugs,
  };
}

export async function requireStaff() {
  const staff = await getStaff();

  if (!staff) {
    redirect("/login?error=unauthorized");
  }

  return staff;
}
