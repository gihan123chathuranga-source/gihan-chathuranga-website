import { createHmac, timingSafeEqual } from "node:crypto";

/** Constant-time comparison for equal-length signature strings. */
export function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** WordPress-compatible HMAC: SHA256(secret, timestamp + "." + rawBody). */
export function signWebhook(secret: string, timestamp: string, rawBody: string): string {
  return "sha256=" + createHmac("sha256", secret).update(timestamp + "." + rawBody).digest("hex");
}

export function isValidSlug(value: unknown): value is string {
  return typeof value === "string" &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(value) &&
    value.length <= 180;
}

/** Accept only a clean HTTPS canonical URL for this exact site and article slug. */
export function validateCanonicalUrl(
  value: unknown,
  siteUrl: string,
  slug: string,
): URL | null {
  if (typeof value !== "string" || !isValidSlug(slug)) return null;

  try {
    const canonical = new URL(value);
    const site = new URL(siteUrl);
    if (
      canonical.protocol !== "https:" ||
      site.protocol !== "https:" ||
      canonical.origin !== site.origin ||
      canonical.pathname.replace(/\/$/, "") !== `/${slug}` ||
      canonical.search ||
      canonical.hash ||
      canonical.username ||
      canonical.password
    ) return null;
    return canonical;
  } catch {
    return null;
  }
}
