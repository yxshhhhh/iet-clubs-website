
import "server-only";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function requireStaff() {
  const supabase = await createSupabaseServerClient();

 const { data: claimsData, error: claimsError } =
  await supabase.auth.getClaims();

  const claims = claimsData?.claims;

  if (claimsError || !claims?.sub) {
    redirect("/login");
  }

  const { data: staff, error: staffError } = await supabaseAdmin
    .from("staff_profiles")
    .select("user_id, role, club_slugs")
    .eq("user_id", claims.sub)
    .maybeSingle();

  if (staffError || !staff) {
    redirect("/login?error=unauthorized");
  }

  return {
    userId: staff.user_id,
    role: staff.role,
    clubSlugs: staff.club_slugs,
  };
}

