
import { CATEGORY_META, type IconKey } from "./category-config";

const WP = (process.env.WP_URL || "https://cms.gihanchathuranga.com").replace(/\/$/, "");

export type Post = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  image: string | null;
  imageAlt: string;
  category: string;
  categorySlug: string;
  categoryId: number;
  minutes: number;
  seo: {
    title: string;
    description: string;
    canonical: string;
    ogTitle: string;
    ogDescription: string;
    ogUrl: string;
    ogImage: string;
    twitterTitle: string;
    twitterDescription: string;
    twitterImage: string;
  } | null;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  count: number;
  description?: string;
  parent?: number;
};

/** A category merged with presentation metadata, arranged as a tree. */
export type CategoryNode = {
  id: number;
  name: string;
  slug: string;
  count: number | null;
  description: string;
  parent: number;
  icon: IconKey;
  note: string;
  children: CategoryNode[];
};

export type CategoryPage = {
  posts: Post[];
  totalPages: number;
  error: boolean;
  outOfRange: boolean;
};

// WordPress API types
type WpRendered = {
  rendered?: string;
};

type WpMedia = {
  source_url?: string;
  alt_text?: string;
  media_details?: {
    sizes?: {
      large?: {
        source_url?: string;
      };
    };
  };
};

type WpTerm = {
  taxonomy?: string;
  name?: string;
  slug?: string;
  id?: number;
};

type YoastImage = {
  url?: string;
};

type WpYoastSEO = {
  title?: string;
  description?: string;
  canonical?: string;
  og_title?: string;
  og_description?: string;
  og_url?: string;
  og_image?: YoastImage[];
  twitter_title?: string;
  twitter_description?: string;
  twitter_image?: string;
};

type WpPost = {
  id: number;
  slug: string;
  title?: WpRendered;
  excerpt?: WpRendered;
  content?: WpRendered;
  date: string;
  yoast_head_json?: WpYoastSEO;
  _embedded?: {
    "wp:featuredmedia"?: WpMedia[];
    "wp:term"?: WpTerm[][];
  };
};

// Strip HTML tags
const strip = (html = "") =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&hellip;|\[&hellip;\]/g, "…")
    .replace(/&#8217;|&#x2019;/g, "’")
    .replace(/&#8211;|&#x2013;/g, "–")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#038;/g, "&")
    .replace(/&#8212;/g, "—")
    .replace(/\s+/g, " ")
    .trim();

// Normalize WordPress post
const normalize = (p: WpPost): Post => {
  const media = p._embedded?.["wp:featuredmedia"]?.[0];

  const terms = p._embedded?.["wp:term"]?.flat() ?? [];

  const cat = terms.find(
    (term) => term.taxonomy === "category"
  );

  const content = p.content?.rendered ?? "";

  const words = strip(content)
    .split(/\s+/)
    .filter(Boolean).length;

  // Yoast SEO metadata
  const yoast = p.yoast_head_json;

  const seo = yoast
    ? {
        title: yoast.title || "",
        description: yoast.description || "",
        canonical: yoast.canonical || "",
        ogTitle: yoast.og_title || "",
        ogDescription: yoast.og_description || "",
        ogUrl: yoast.og_url || "",
        ogImage: yoast.og_image?.[0]?.url || "",
        twitterTitle: yoast.twitter_title || "",
        twitterDescription: yoast.twitter_description || "",
        twitterImage: yoast.twitter_image || "",
      }
    : null;

  return {
    id: p.id,
    slug: p.slug,
    title: strip(p.title?.rendered ?? "Untitled"),
    excerpt: strip(p.excerpt?.rendered ?? ""),
    content,
    date: p.date,

    image:
      media?.media_details?.sizes?.large?.source_url ??
      media?.source_url ??
      null,

    imageAlt:
      media?.alt_text ||
      strip(p.title?.rendered ?? ""),

    category: cat?.name ?? "General Knowledge",
    categorySlug: cat?.slug ?? "general-knowledge",
    categoryId: cat?.id ?? 0,

    minutes: Math.max(1, Math.ceil(words / 220)),

    seo,
  };
};

// Fetch WordPress API
async function wpFetch<T>(
  path: string,
  revalidate = 300,
  tags: string[] = ["wp-posts"]
): Promise<T | null> {
  try {
    const response = await fetch(
      `${WP}/wp-json/wp/v2/${path}`,
      {
        next: { revalidate, tags },
      }
    );

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch (error) {
    console.error("WordPress API error:", error);
    return null;
  }
}

// Fetch WordPress API and keep pagination headers
type Paged<T> =
  | { ok: true; data: T; totalPages: number }
  | { ok: false; status: number };

async function wpFetchPaged<T>(
  path: string,
  revalidate = 300,
  tags: string[] = ["wp-posts"]
): Promise<Paged<T>> {
  try {
    const response = await fetch(`${WP}/wp-json/wp/v2/${path}`, {
      next: { revalidate, tags },
    });

    if (!response.ok) {
      return { ok: false, status: response.status };
    }

    return {
      ok: true,
      data: (await response.json()) as T,
      totalPages: Number(response.headers.get("X-WP-TotalPages")) || 1,
    };
  } catch (error) {
    console.error("WordPress API error:", error);
    return { ok: false, status: 0 };
  }
}

// Get all posts
export async function getPosts(
  perPage = 10,
  page = 1
): Promise<Post[]> {
  const data = await wpFetch<WpPost[]>(
    `posts?_embed&status=publish&per_page=${perPage}&page=${page}&orderby=date&order=desc`
  );

  return Array.isArray(data)
    ? data.map(normalize)
    : [];
}

// Get single post
export async function getPost(
  slug: string
): Promise<Post | null> {
  const data = await wpFetch<WpPost[]>(
    `posts?_embed&slug=${encodeURIComponent(slug)}&status=publish`,
    300,
    ["wp-posts", `wp-post:${slug}`]
  );

  return data?.[0]
    ? normalize(data[0])
    : null;
}

// Get single post using category and post slug
export async function getPostByCategory(
  categorySlug: string,
  postSlug: string
): Promise<Post | null> {
  const post = await getPost(postSlug);

  if (!post || post.categorySlug !== categorySlug) {
    return null;
  }

  return post;
}

// Get categories
export async function getCategories(): Promise<Category[]> {
  const data = await wpFetch<Category[]>(
    "categories?per_page=100&hide_empty=false&_fields=id,name,slug,count,description,parent",
    3600,
    ["wp-categories"]
  );

  return Array.isArray(data)
    ? data
    : [];
}

// Get category counts
export async function getCategoryCounts(): Promise<
  Record<string, number>
> {
  const cats = await getCategories();

  return Object.fromEntries(
    cats.map((category) => [
      category.slug,
      category.count,
    ])
  );
}

// Get posts by category
export async function getCategoryPosts(
  slug: string,
  page = 1
): Promise<{
  category: Category | null;
  posts: Post[];
}> {
  const cats = await wpFetch<Category[]>(
    `categories?slug=${encodeURIComponent(slug)}`,
    3600,
    ["wp-categories"]
  );

  const category = cats?.[0] ?? null;

  if (!category) {
    return {
      category: null,
      posts: [],
    };
  }

  const data = await wpFetch<WpPost[]>(
    `posts?_embed&categories=${category.id}&per_page=12&page=${page}&status=publish`
  );

  return {
    category,
    posts: Array.isArray(data)
      ? data.map((post) => ({
          ...normalize(post),
          category: category.name,
          categorySlug: category.slug,
          categoryId: category.id,
        }))
      : [],
  };
}

// Build the category tree
export async function getCategoryTree(): Promise<CategoryNode[]> {
  const live = await getCategories();
  const byId = new Map(live.map((c) => [c.id, c]));
  const known = new Set(CATEGORY_META.map((m) => m.id));

  const toNode = (
    id: number,
    fallback: {
      name: string;
      slug: string;
      parent: number;
      icon: IconKey;
      note: string;
    }
  ): CategoryNode => {
    const c = byId.get(id);
    return {
      id,
      name: c ? strip(c.name) : fallback.name,
      slug: c?.slug ?? fallback.slug,
      count: c ? c.count : null,
      description: c ? strip(c.description ?? "") : "",
      parent: c ? c.parent ?? 0 : fallback.parent,
      icon: fallback.icon,
      note: fallback.note,
      children: [],
    };
  };

  const nodes: CategoryNode[] = CATEGORY_META.map((m) =>
    toNode(m.id, { ...m, parent: m.parent ?? 0 })
  );

  for (const c of live) {
    if (known.has(c.id) || c.slug === "uncategorized" || c.count === 0) continue;

    nodes.push(
      toNode(c.id, {
        name: c.name,
        slug: c.slug,
        parent: c.parent ?? 0,
        icon: "folder",
        note: "",
      })
    );
  }

  const byNodeId = new Map(nodes.map((n) => [n.id, n]));
  const roots: CategoryNode[] = [];

  for (const node of nodes) {
    const parent = byNodeId.get(node.parent);
    if (parent) parent.children.push(node);
    else roots.push(node);
  }

  return roots;
}

export const flattenCategories = (tree: CategoryNode[]): CategoryNode[] =>
  tree.flatMap((n) => [n, ...flattenCategories(n.children)]);

// Find one category (and its parent) by slug
export async function getCategoryBySlug(
  slug: string
): Promise<{
  category: CategoryNode;
  parent: CategoryNode | null;
} | null> {
  const tree = await getCategoryTree();
  const all = flattenCategories(tree);
  const category = all.find((n) => n.slug === slug);

  if (!category) return null;

  return {
    category,
    parent: all.find((n) => n.id === category.parent) ?? null,
  };
}

// One page of posts that belong directly to a category
export async function getCategoryPostsPage(
  category: Pick<CategoryNode, "id" | "name" | "slug">,
  page = 1,
  perPage = 12
): Promise<CategoryPage> {
  const res = await wpFetchPaged<WpPost[]>(
    `posts?_embed&categories=${category.id}&per_page=${perPage}&page=${page}&status=publish&orderby=date&order=desc`
  );

  if (!res.ok) {
    return {
      posts: [],
      totalPages: 1,
      error: res.status !== 400,
      outOfRange: res.status === 400,
    };
  }

  const seen = new Set<number>();
  const posts: Post[] = [];

  for (const raw of Array.isArray(res.data) ? res.data : []) {
    if (seen.has(raw.id)) continue;
    seen.add(raw.id);

    const ids = (raw._embedded?.["wp:term"] ?? [])
      .flat()
      .filter((t) => t.taxonomy === "category")
      .map((t) => t.id);

    if (ids.length > 0 && !ids.includes(category.id)) continue;

    posts.push({
      ...normalize(raw),
      category: category.name,
      categorySlug: category.slug,
      categoryId: category.id,
    });
  }

  return {
    posts,
    totalPages: res.totalPages,
    error: false,
    outOfRange: false,
  };
}

// Search posts
export async function searchPosts(
  query: string
): Promise<Post[]> {
  if (!query.trim()) {
    return [];
  }

  const data = await wpFetch<WpPost[]>(
    `posts?_embed&search=${encodeURIComponent(query)}&per_page=30&status=publish`
  );

  return Array.isArray(data)
    ? data.map(normalize)
    : [];
}

// Format date
export const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
