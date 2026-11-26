import { cookies, headers } from "next/headers";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { securityHeaders, verifyOrigin } from "@/lib/security";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const SESSION_COOKIE = "admin_session";
const SESSION_MAX_AGE = 7 * 24 * 60 * 60;
const LOGIN_LIMIT = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

function json(
  body: Record<string, unknown>,
  status: number
): Response {
  return Response.json(body, { status, headers: securityHeaders() });
}

function sessionSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET is missing or too short");
  }
  return new TextEncoder().encode(secret);
}

export async function POST(request: Request): Promise<Response> {
  if (!verifyOrigin(request)) {
    return json({ error: "Forbidden" }, 403);
  }

  const requestHeaders = await headers();
  const ip = clientIp(new Headers(requestHeaders));
  if (!rateLimit(`admin-login:${ip}`, LOGIN_LIMIT, LOGIN_WINDOW_MS)) {
    return json(
      { error: "Too many login attempts. Please try again later." },
      429
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "Invalid credentials" }, 400);
  }

  if (typeof payload !== "object" || payload === null) {
    return json({ error: "Invalid credentials" }, 400);
  }

  const record = payload as Record<string, unknown>;
  const email = typeof record.email === "string" ? record.email.trim() : "";
  const password =
    typeof record.password === "string" ? record.password.trim() : "";

  if (!email || !password) {
    return json({ error: "Invalid credentials" }, 400);
  }

  const expectedEmail = (process.env.ADMIN_EMAIL ?? "").trim();
  const passwordHash = (process.env.ADMIN_PASSWORD_HASH ?? "").trim();

  let passwordMatches = false;
  if (passwordHash) {
    try {
      passwordMatches = await bcrypt.compare(password, passwordHash);
    } catch (err) {
      console.error("Bcrypt error:", err);
      passwordMatches = false;
    }
  }

  const emailMatches =
    expectedEmail.length > 0 &&
    email.toLowerCase() === expectedEmail.toLowerCase();

  // --- DEBUGGING LOGS ADDED HERE ---
  console.log("\n=== LOGIN DEBUG ===");
  console.log("Typed Email:", JSON.stringify(email));
  console.log("Env Email:  ", JSON.stringify(expectedEmail));
  console.log("Typed Pass: ", JSON.stringify(password));
  console.log("Env Hash:   ", JSON.stringify(passwordHash));
  console.log("Email matches:", emailMatches);
  console.log("Pass matches: ", passwordMatches);
  console.log("===================\n");

  if (!emailMatches || !passwordMatches) {
    return json({ error: "Invalid credentials" }, 401);
  }

  let token: string;
  try {
    token = await new SignJWT({ email: expectedEmail })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime(`${SESSION_MAX_AGE}s`)
      .sign(sessionSecret());
  } catch {
    return json({ error: "Unable to sign in right now" }, 500);
  }

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });

  return json({ ok: true }, 200);
}