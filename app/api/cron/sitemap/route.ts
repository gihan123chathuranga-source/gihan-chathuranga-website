import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/category-config";
import { safeEqual } from "@/lib/revalidation-security.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

type GoogleTokenResponse = { access_token?: string; error?: string };

async function submitSitemapToSearchConsole(sitemapUrl: string) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
  const property = process.env.GSC_SITE_URL || "sc-domain:gihanchathuranga.com";

  if (!clientId || !clientSecret || !refreshToken) {
    return { status: "skipped" as const, reason: "Google Search Console OAuth environment variables are not configured." };
  }

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
  });

  if (!tokenResponse.ok) {
    return { status: "failed" as const, reason: `Google OAuth token refresh failed (HTTP ${tokenResponse.status}).` };
  }

  const token = (await tokenResponse.json()) as GoogleTokenResponse;
  if (!token.access_token) {
    return { status: "failed" as const, reason: "Google OAuth did not return an access token." };
  }

  const endpoint =
    `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/sitemaps/${encodeURIComponent(sitemapUrl)}`;
  const submitResponse = await fetch(endpoint, {
    method: "PUT",
    headers: { authorization: `Bearer ${token.access_token}` },
    cache: "no-store",
  });

  if (!submitResponse.ok) {
    return { status: "failed" as const, reason: `Search Console sitemap submission failed (HTTP ${submitResponse.status}).` };
  }

  return { status: "submitted" as const, property, sitemap_url: sitemapUrl };
}

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization") ?? "";

  if (!cronSecret || cronSecret.length < 32 || !safeEqual(authorization, `Bearer ${cronSecret}`)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  // Expire the WordPress REST data and sitemap route caches.
  revalidateTag("wp-posts");
  revalidateTag("wp-categories");
  revalidatePath("/sitemap.xml");

  const sitemapUrl = new URL("/sitemap.xml", SITE_URL).toString();
  const sitemapResponse = await fetch(sitemapUrl, {
    cache: "no-store",
    redirect: "manual",
    headers: { accept: "application/xml,text/xml;q=0.9,*/*;q=0.1" },
  });

  if (!sitemapResponse.ok) {
    return NextResponse.json(
      { ok: false, sitemap_url: sitemapUrl, error: `Sitemap refresh check failed (HTTP ${sitemapResponse.status}).` },
      { status: 502 }
    );
  }

  const finalUrl = new URL(sitemapResponse.url || sitemapUrl);
  if (finalUrl.origin !== SITE_URL) {
    return NextResponse.json({ ok: false, error: "Sitemap resolved to an unexpected website origin." }, { status: 502 });
  }

  const xml = await sitemapResponse.text();
  if (!xml.includes("<urlset") && !xml.includes("<sitemapindex")) {
    return NextResponse.json({ ok: false, error: "The sitemap response was not valid sitemap XML." }, { status: 502 });
  }

  const googleSubmission = await submitSitemapToSearchConsole(sitemapUrl);
  return NextResponse.json({
    ok: true,
    sitemap_url: sitemapUrl,
    sitemap_http_status: sitemapResponse.status,
    sitemap_xml_verified: true,
    google_submission: googleSubmission,
    note: "Sitemap submission notifies Google; it does not guarantee crawling or indexing.",
  });
}
