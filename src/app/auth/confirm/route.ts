
import { NextRequest, NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase-server";

const allowedTypes: EmailOtpType[] = ["invite", "recovery"];

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);

  const tokenHash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type");
  const next = requestUrl.searchParams.get("next") ?? "/dashboard";

  const safeNext =
    next.startsWith("/") && !next.startsWith("//")
      ? next
      : "/dashboard";

  if (
    !tokenHash ||
    !type ||
    !allowedTypes.includes(type as EmailOtpType)
  ) {
    return NextResponse.redirect(
      new URL("/login?error=invalid_invitation", requestUrl.origin)
    );
  }

  const supabase = await createSupabaseServerClient();

  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: type as EmailOtpType,
  });

  if (error) {
    console.error("Invitation verification failed:", error.message);

    return NextResponse.redirect(
      new URL("/login?error=invitation_verification", requestUrl.origin)
    );
  }

  return NextResponse.redirect(
    new URL(safeNext, requestUrl.origin)
  );
}
