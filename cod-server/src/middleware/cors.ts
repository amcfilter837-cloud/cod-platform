/**
 * CORS Middleware
 * 
 * Handles Cross-Origin Resource Sharing for client requests.
 * In production, restricts origins to the configured ALLOWED_ORIGINS list.
 * In development, allows all origins for easier local testing.
 */

import { Context, Next } from "hono";
import type { AppContext } from "@/types/app";

function isOriginAllowed(origin: string, allowedOrigins: string[]): boolean {
  for (const pattern of allowedOrigins) {
    if (pattern === origin) return true;
    if (pattern.includes("://*.")) {
      const [scheme, suffix] = pattern.split("://*.");
      try {
        const parsed = new URL(origin);
        if (parsed.protocol === `${scheme}:` && (parsed.hostname === suffix || parsed.hostname.endsWith(`.${suffix}`))) {
          return true;
        }
      } catch {
        // Ignore malformed Origin header
      }
    }
  }
  return false;
}

export async function corsMiddleware(c: Context<AppContext>, next: Next) {
  const env = c.env;
  const requestOrigin = c.req.header("origin");
  
  // Determine allowed origins based on environment
  let allowedOrigin = "*";
  
  const configuredOrigins = [env.ALLOWED_ORIGINS, env.DASHBOARD_URL, env.STOREFRONT_URL]
    .filter(Boolean)
    .flatMap(v => v!.split(",").map(o => o.trim()))
    .filter(Boolean);

  if (env.ENVIRONMENT === "production" && configuredOrigins.length > 0) {
    // In production, validate against whitelist (supports exact origins and https://*.domain wildcards)
    if (requestOrigin && isOriginAllowed(requestOrigin, configuredOrigins)) {
      allowedOrigin = requestOrigin;
    } else {
      // Default to first allowed origin if request origin doesn't match
      allowedOrigin = configuredOrigins[0] || "*";
    }
  } else if (requestOrigin) {
    // In development, echo back the request origin (allows localhost on any port)
    allowedOrigin = requestOrigin;
  }

  const applyCorsHeaders = () => {
    c.header("Access-Control-Allow-Origin", allowedOrigin);
    c.header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    c.header("Access-Control-Allow-Headers", "Content-Type, X-API-Key, X-Store-API-Key, Accept, Authorization");
    c.header("Access-Control-Expose-Headers", "Content-Type, X-API-Key, X-Store-API-Key");
    c.header("Access-Control-Max-Age", "86400");

    // Only set credentials header if origin is specific (not *)
    if (allowedOrigin !== "*") {
      c.header("Access-Control-Allow-Credentials", "true");
    }
  };

  applyCorsHeaders();

  // Handle preflight requests
  if (c.req.method === "OPTIONS") {
    return c.body(null, 204, {
      "Access-Control-Allow-Origin": allowedOrigin,
      "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-API-Key, X-Store-API-Key, Accept, Authorization",
      "Access-Control-Max-Age": "86400",
    });
  }

  await next();

  // Handlers that return a raw `new Response(...)` (streamed PDFs, R2 objects)
  // bypass Hono's prepared-header application, so the headers set before
  // `next()` never reach them — re-apply on the final response.
  applyCorsHeaders();
}

