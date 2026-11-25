import { cookies } from "next/headers";
import { securityHeaders } from "@/lib/security";

const SESSION_COOKIE = "admin_session";

export async function POST(): Promise<Response> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);

  return Response.json(
    { ok: true },
    { status: 200, headers: securityHeaders() }
  );
}
