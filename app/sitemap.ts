import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/category-config";

const WP_URL = (
  process.env.WP_URL || "https://cms.gihanchathuranga.com"
).replace(/\/$/, "");

type WpPost = {
  slug: string;
  modified_gmt?: string;
  modified?: string;
};

type WpCategory = { slug: string };

function parseModified(post: WpPost): Date | undefined {
  const raw = post.modified_gmt || post.modified;
  if (!raw) return undefined;
  const normalized = raw.endsWith("Z") || /[+-]\d{2}:\d{2}$/.test(raw)
    ? raw
    : `${raw.replace(" ", "T")}Z`;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

async function getAllPosts(): Promise<WpPost[]> {
  const allPosts: WpPost[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const response = await fetch(
      `${WP_URL}/wp-json/wp/v2/posts?status=publish&per_page=100&page=${page}&_fields=slug,modified_gmt,modified`,
      { next: { revalidate: 3600, tags: ["wp-posts"] } }
    );
    if (!response.ok) {
      throw new Error(`WordPress posts API error: ${response.status}`);
    }
    const posts = (await response.json()) as WpPost[];
    allPosts.push(...posts.filter((post) => typeof post.slug === "string" && post.slug.length > 0));
    totalPages = Number(response.headers.get("X-WP-TotalPages")) || 1;
    page++;
  } while (page <= totalPages);

  const unique = new Map<string, WpPost>();
  for (const post of allPosts) unique.set(post.slug, post);
  return [...unique.values()];
}

async function getCategories(): Promise<WpCategory[]> {
  const allCategories: WpCategory[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const response = await fetch(
      `${WP_URL}/wp-json/wp/v2/categories?per_page=100&page=${page}&hide_empty=true&_fields=slug`,
      { next: { revalidate: 3600, tags: ["wp-categories"] } }
    );
    if (!response.ok) {
      throw new Error(`WordPress categories API error: ${response.status}`);
    }
    const categories = (await response.json()) as WpCategory[];
    allCategories.push(...categories.filter((category) => typeof category.slug === "string" && category.slug.length > 0));
    totalPages = Number(response.headers.get("X-WP-TotalPages")) || 1;
    page++;
  } while (page <= totalPages);

  const unique = new Map<string, WpCategory>();
  for (const category of allCategories) unique.set(category.slug, category);
  return [...unique.values()];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, categories] = await Promise.all([getAllPosts(), getCategories()]);
  const entries: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/blog`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.5 },
    ...posts.map((post) => ({
      url: `${SITE_URL}/${post.slug}`,
      lastModified: parseModified(post),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...categories.map((category) => ({
      url: `${SITE_URL}/category/${category.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];

  const unique = new Map<string, MetadataRoute.Sitemap[number]>();
  for (const entry of entries) unique.set(entry.url, entry);
  return [...unique.values()];
}
