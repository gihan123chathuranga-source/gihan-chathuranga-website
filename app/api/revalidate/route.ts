import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { SITE_URL } from "@/lib/category-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 64 * 1024;
const MAX_CLOCK_SKEW_SECONDS = 5 * 60;

type PublishPayload = {
  event?: string;
  delivery_id?: string;
  post_id?: number;
  slug?: string;
  canonical_url?: string;
  categories?: string[];
  revalidate_sitemap?: boolean;
};

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function validSlug(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(value) && value.length <= 180;
}

export async function POST(request: NextRequest) {
  const secret = process.env.NEXTJS_REVALIDATE_SECRET;
  if (!secret || secret.length < 32) {
    return NextResponse.json({ error: "Revalidation endpoint is not configured." }, { status: 503 });
  }

  const timestamp = request.headers.get("x-aibap-timestamp") ?? "";
  const signature = request.headers.get("x-aibap-signature") ?? "";
  const epoch = Number(timestamp);
  if (!/^\d{10}$/.test(timestamp) || !Number.isFinite(epoch) || Math.abs(Date.now() / 1000 - epoch) > MAX_CLOCK_SKEW_SECONDS) {
    return NextResponse.json({ error: "Invalid or expired webhook timestamp." }, { status: 401 });
  }

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (declaredLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Webhook body is too large." }, { status: 413 });
  }
  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Webhook body is too large." }, { status: 413 });
  }

  const expected = "sha256=" + createHmac("sha256", secret).update(timestamp + "." + rawBody).digest("hex");
  if (!safeEqual(signature, expected)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let payload: PublishPayload;
  try {
    payload = JSON.parse(rawBody) as PublishPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!["post.published", "post.updated", "post.test"].includes(payload.event ?? "")) {
    return NextResponse.json({ error: "Unsupported webhook event." }, { status: 400 });
  }
  if (!validSlug(payload.slug)) {
    return NextResponse.json({ error: "Invalid article slug." }, { status: 400 });
  }

  let canonical: URL;
  try {
    canonical = new URL(payload.canonical_url ?? "");
  } catch {
    return NextResponse.json({ error: "Invalid canonical URL." }, { status: 400 });
  }
  if (
    canonical.origin !== SITE_URL ||
    canonical.pathname.replace(/\/$/, "") !== `/${payload.slug}` ||
    canonical.search ||
    canonical.hash
  ) {
    return NextResponse.json({ error: "Canonical URL does not match the configured website and article slug." }, { status: 400 });
  }

  const paths = new Set<string>(["/", "/blog", `/${payload.slug}`]);
  const shouldRevalidateSitemap = payload.revalidate_sitemap !== false;
  if (shouldRevalidateSitemap) paths.add("/sitemap.xml");
  for (const category of Array.isArray(payload.categories) ? payload.categories : []) {
    if (validSlug(category)) paths.add(`/category/${category}`);
  }

  // Invalidate shared WordPress data and the concrete route variants.
  revalidateTag("wp-posts");
  revalidateTag(`wp-post:${payload.slug}`);
  revalidateTag("wp-categories");
  for (const path of paths) {
    revalidatePath(path);
  }

  return NextResponse.json({
    ok: true,
    delivery_id: payload.delivery_id ?? null,
    canonical_url: canonical.toString(),
    revalidated_paths: [...paths],
    sitemap_revalidation_requested: shouldRevalidateSitemap,
  });
}
