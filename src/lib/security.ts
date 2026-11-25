/**
 * Security headers for responses.
 * Add these to every route handler and server action that returns a Response.
 */
export function securityHeaders(): HeadersInit {
  return {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "DENY",
    "Content-Security-Policy":
      "default-src 'self'; " +
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
      "style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data: blob:; " +
      "font-src 'self' data:; " +
      "connect-src 'self'; " +
      "frame-ancestors 'none'; " +
      "base-uri 'self'; " +
      "form-action 'self'",
  };
}

/**
 * Middleware-friendly CSP for Next.js 16. This is a permissive CSP
 * that still blocks inline scripts/styles from loading from external sources.
 */
export const CSP_HEADER = {
  "Content-Security-Policy":
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
    "style-src 'self' 'unsafe-inline'; " +
    "img-src 'self' data: blob: https:; " +
    "font-src 'self' data:; " +
    "connect-src 'self' https://api.resend.com; " +
    "frame-ancestors 'none'; " +
    "base-uri 'self'; " +
    "form-action 'self'",
};

/**
 * Verify the request Origin header matches the expected site origin.
 * Call this in POST/PUT/DELETE/PATCH route handlers to prevent CSRF.
 */
export function verifyOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (!origin) return false;

  // Allow the exact site URL
  if (origin === siteUrl) return true;

  // Also allow same-origin (when host is used)
  if (host && origin === `https://${host}`) return true;
  if (host && origin === `http://${host}`) return true;

  return false;
}

/**
 * Throw if origin is invalid. Call at the top of mutating route handlers.
 */
export function requireValidOrigin(request: Request): void {
  if (!verifyOrigin(request)) {
    throw new Error("INVALID_ORIGIN");
  }
}