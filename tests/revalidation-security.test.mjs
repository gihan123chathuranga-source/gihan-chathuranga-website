import test from "node:test";
import assert from "node:assert/strict";
import { isValidSlug, safeEqual, signWebhook, validateCanonicalUrl } from "../lib/revalidation-security.mjs";

const secret = "test-secret-that-is-at-least-32-characters-long";
const timestamp = "1798675200";
const body = JSON.stringify({ event: "post.published", slug: "sample-article" });

test("creates the documented SHA-256 webhook signature", () => {
  const signature = signWebhook(secret, timestamp, body);
  assert.match(signature, /^sha256=[a-f0-9]{64}$/);
  assert.equal(safeEqual(signature, signWebhook(secret, timestamp, body)), true);
});

test("rejects modified body or timestamp signatures", () => {
  const signature = signWebhook(secret, timestamp, body);
  assert.equal(safeEqual(signature, signWebhook(secret, timestamp, body + " ")), false);
  assert.equal(safeEqual(signature, signWebhook(secret, "1798675201", body)), false);
});

test("compares signatures safely and rejects unequal lengths", () => {
  assert.equal(safeEqual("abc", "abc"), true);
  assert.equal(safeEqual("abc", "abcd"), false);
  assert.equal(safeEqual("abc", "abd"), false);
});

test("accepts valid article slugs and rejects traversal or malformed slugs", () => {
  assert.equal(isValidSlug("sample-article-2026"), true);
  assert.equal(isValidSlug("Sample-Article"), true);
  assert.equal(isValidSlug("../wp-admin"), false);
  assert.equal(isValidSlug("two--hyphens"), false);
  assert.equal(isValidSlug("a".repeat(181)), false);
  assert.equal(isValidSlug(123), false);
});

test("accepts only the exact non-www HTTPS article canonical URL", () => {
  const url = validateCanonicalUrl(
    "https://gihanchathuranga.com/sample-article",
    "https://gihanchathuranga.com",
    "sample-article",
  );
  assert.equal(url?.toString(), "https://gihanchathuranga.com/sample-article");
});

test("rejects www, wrong slug, query, fragment, HTTP and credentials", () => {
  const invalid = [
    "https://www.gihanchathuranga.com/sample-article",
    "https://gihanchathuranga.com/another-article",
    "https://gihanchathuranga.com/sample-article?preview=1",
    "https://gihanchathuranga.com/sample-article#top",
    "http://gihanchathuranga.com/sample-article",
    "https://user:pass@gihanchathuranga.com/sample-article",
  ];
  for (const value of invalid) {
    assert.equal(validateCanonicalUrl(value, "https://gihanchathuranga.com", "sample-article"), null, value);
  }
});

test("rejects malformed URLs and slugs", () => {
  assert.equal(validateCanonicalUrl("not-a-url", "https://gihanchathuranga.com", "sample-article"), null);
  assert.equal(validateCanonicalUrl("https://gihanchathuranga.com/sample-article", "https://gihanchathuranga.com", "../bad"), null);
});
