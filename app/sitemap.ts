
import type { MetadataRoute } from "next";

const SITE_URL = "https://www.gihanchathuranga.com";

// Refresh sitemap data regularly so newly published WordPress posts appear promptly.
export const revalidate = 300;
const WP_URL = (
  process.env.WP_URL || "https://cms.gihanchathuranga.com"
).replace(/\/$/, "");

type WpPost = {
  slug: string;
  modified_gmt?: string;
  modified?: string;
};

type WpCategory = {
  slug: string;
};

async function getAllPosts(): Promise<WpPost[]> {
  const allPosts: WpPost[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const response = await fetch(
      `${WP_URL}/wp-json/wp/v2/posts?status=publish&per_page=100&page=${page}&_fields=slug,modified_gmt,modified`,
      { next: { revalidate: 300 } }
    );

    if (!response.ok) {
      throw new Error(`WordPress posts API error: ${response.status}`);
    }

    const posts: WpPost[] = await response.json();

    allPosts.push(...posts);

    totalPages =
      Number(response.headers.get("X-WP-TotalPages")) || 1;

    page++;
  } while (page <= totalPages);

  return allPosts;
}

async function getCategories(): Promise<WpCategory[]> {
  const response = await fetch(
    `${WP_URL}/wp-json/wp/v2/categories?per_page=100&hide_empty=true&_fields=slug`,
    { next: { revalidate: 300 } }
  );

  if (!response.ok) {
    throw new Error(`WordPress categories API error: ${response.status}`);
  }

  return response.json();
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, categories] = await Promise.all([
    getAllPosts(),
    getCategories(),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/blog`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.5 },
  ];

  const postPages: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/${post.slug}`,
    lastModified: post.modified_gmt
      ? new Date(`${post.modified_gmt.replace(" ", "T")}Z`)
      : post.modified
        ? new Date(post.modified)
        : undefined,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const categoryPages: MetadataRoute.Sitemap = categories.map(
    (category) => ({
      url: `${SITE_URL}/category/${category.slug}`,
      changeFrequency: "weekly",
      priority: 0.6,
    })
  );

  return [...staticPages, ...postPages, ...categoryPages];
}
