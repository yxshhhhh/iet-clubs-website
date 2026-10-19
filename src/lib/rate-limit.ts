
import "server-only";

import { createHmac } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function checkRateLimit(
  request: Request,
  scope: string,
  maxRequests = 5,
  windowSeconds = 600
): Promise<boolean> {
  const secret = process.env.SUPABASE_SECRET_KEY;

  if (!secret) {
    throw new Error("Rate-limit signing secret is missing.");
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");

  const address =
    forwardedFor?.split(",")[0]?.trim() ||
    realIp?.trim() ||
    (process.env.NODE_ENV === "development"
      ? "local-development"
      : null);

  if (!address) {
    throw new Error("Client address is unavailable.");
  }

  const keyHash = createHmac("sha256", secret)
    .update(`${scope}:${address}`)
    .digest("hex");

  const { data, error } = await supabaseAdmin.rpc(
    "consume_api_rate_limit",
    {
      p_key_hash: keyHash,
      p_max_requests: maxRequests,
      p_window_seconds: windowSeconds,
    }
  );

  if (error) {
    console.error("Rate-limit check failed:", error.message);
    throw new Error("Rate-limit service is unavailable.");
  }

  return data === true;
}
