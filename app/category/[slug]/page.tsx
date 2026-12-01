import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategoryBySlug, getCategoryPostsPage, getCategoryTree, flattenCategories } from "@/lib/wp";
import { SITE_URL } from "@/lib/category-config";
import PostCard from "@/components/PostCard";
import Pagination from "@/components/Pagination";
import Breadcrumbs from "@/components/Breadcrumbs";
import CategoryIcon from "@/components/CategoryIcon";

export const revalidate = 300;

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
};

const parsePage = (v?: string) => {
  const n = Number.parseInt(v ?? "1", 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
};

// Pre-render every known category; unknown slugs are resolved on demand.
export async function generateStaticParams() {
  const all = flattenCategories(await getCategoryTree());
  return all.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = parsePage((await searchParams).page);
  const found = await getCategoryBySlug(slug);
  if (!found) return { title: "Category Not Found", robots: { index: false } };

  const { category } = found;
  const suffix = page > 1 ? ` – Page ${page}` : "";
  const title = `${category.name} Articles & Insights${suffix} | Gihan Chathuranga`;
  const description =
    category.description ||
    `Read the latest ${category.name} articles, guides and insights from Gihan Chathuranga’s knowledge journal.`;
  const url = `${SITE_URL}/category/${category.slug}${page > 1 ? `?page=${page}` : ""}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: { title, description, url, type: "website", siteName: "Gihan Chathuranga" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const page = parsePage((await searchParams).page);

  const found = await getCategoryBySlug(slug);
  if (!found) notFound();
  const { category, parent } = found;

  const result = await getCategoryPostsPage(category, page);
  if (result.outOfRange && page > 1) notFound();

  const basePath = `/category/${category.slug}`;
  const crumbs = [
    { label: "Home", href: "/" },
    ...(parent ? [{ label: parent.name, href: `/category/${parent.slug}` }] : []),
    { label: category.name },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: c.label,
          item: c.href ? `${SITE_URL}${c.href === "/" ? "" : c.href}` : `${SITE_URL}${basePath}`,
        })),
      },
      {
        "@type": "CollectionPage",
        name: `${category.name} Articles`,
        url: `${SITE_URL}${basePath}`,
        description: category.description || undefined,
      },
    ],
  };

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Breadcrumbs items={crumbs} />

      <header className="mt-8 flex items-start gap-5">
        <div className="hidden h-14 w-14 shrink-0 place-items-center rounded-full border border-line bg-card text-accent sm:grid">
          <CategoryIcon name={category.icon} size={26} />
        </div>
        <div>
          <p className="text-sm font-medium uppercase tracking-[.2em] text-accent">
            {parent ? `${parent.name} · Subcategory` : "Browse Category"}
          </p>
          <h1 className="mt-3 font-serif text-5xl tracking-tight md:text-7xl">{category.name}</h1>
          {category.description && <p className="mt-5 max-w-2xl leading-relaxed text-muted">{category.description}</p>}
          {category.count !== null && (
            <p className="mt-4 text-sm text-muted">
              {category.count} published {category.count === 1 ? "article" : "articles"}
            </p>
          )}
        </div>
      </header>

      {category.children.length > 0 && (
        <nav aria-label={`${category.name} subcategories`} className="mt-8 flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted">Explore:</span>
          {category.children.map((k) => (
            <Link
              key={k.id}
              href={`/category/${k.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-1.5 text-sm font-medium transition hover:border-accent hover:text-accent"
            >
              {k.name}
              {k.count !== null && <span className="text-muted">{k.count}</span>}
            </Link>
          ))}
        </nav>
      )}

      {result.error ? (
        <div role="alert" className="mt-12 rounded-xl border border-line p-8">
          <p className="font-medium">We couldn’t load articles right now.</p>
          <p className="mt-2 text-sm text-muted">The content server didn’t respond. Please try again in a moment.</p>
          <Link href={page > 1 ? `${basePath}?page=${page}` : basePath} className="mt-5 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white">
            Try again
          </Link>
        </div>
      ) : result.posts.length > 0 ? (
        <>
          <h2 className="sr-only">{category.name} articles</h2>
          <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {result.posts.map((post) => <PostCard key={post.id} post={post} />)}
          </div>
          <Pagination basePath={basePath} page={page} totalPages={result.totalPages} />
        </>
      ) : (
        <div className="mt-12 rounded-xl border border-line p-8">
          <p className="font-medium">No published articles in {category.name} yet.</p>
          <p className="mt-2 text-sm text-muted">Check back soon, or browse another category.</p>
          <Link href="/#categories" className="mt-5 inline-flex text-sm font-medium text-accent underline-offset-4 hover:underline">Browse all categories</Link>
        </div>
      )}
    </section>
  );
}
