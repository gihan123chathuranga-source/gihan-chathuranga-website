export function safeEqual(left: string, right: string): boolean;
export function signWebhook(secret: string, timestamp: string, rawBody: string): string;
export function isValidSlug(value: unknown): value is string;
export function validateCanonicalUrl(value: unknown, siteUrl: string, slug: string): URL | null;
