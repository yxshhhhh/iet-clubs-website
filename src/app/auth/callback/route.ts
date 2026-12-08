
import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);

  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const rawType = requestUrl.searchParams.get("type");

  const supabase = await createSupabaseServerClient();

  // Handle invitation and password recovery links using token_hash.
  const allowedTypes = ["invite", "recovery"] as const;

  if (
    tokenHash &&
    rawType &&
    allowedTypes.includes(rawType as (typeof allowedTypes)[number])
  ) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: rawType as EmailOtpType,
    });

    if (!error) {
      return NextResponse.redirect(
        new URL("/auth/set-password", requestUrl.origin)
      );
    }

    console.error("Auth token verification failed:", error.message);
  }

  // Handle PKCE authentication links.
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(
        new URL("/auth/set-password", requestUrl.origin)
      );
    }

    console.error("Auth code exchange failed:", error.message);
  }

  return NextResponse.redirect(
    new URL("/login?error=auth_callback", requestUrl.origin)
  );
}
