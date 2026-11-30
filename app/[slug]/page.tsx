
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPost, fmtDate } from "@/lib/wp";

export const revalidate = 300;

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

// SEO Metadata
export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return {
      title: "Article Not Found",
    };
  }

  const siteUrl = "https://www.gihanchathuranga.com";

  return {
    title: post.title,
    description: post.excerpt,
    alternates: {
      canonical: `${siteUrl}/${post.slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      url: `${siteUrl}/${post.slug}`,
      publishedTime: post.date,
      images: post.image ? [post.image] : [],
    },
  };
}

// Article Page
export default async function ArticlePage({
  params,
}: Props) {
  const { slug } = await params;

  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  return (
    <main className="min-h-screen">
      <article className="mx-auto max-w-4xl px-5 py-12 md:px-8 md:py-20">

        {/* Category */}
        <p className="text-sm font-semibold uppercase tracking-[.2em] text-accent">
          {post.category}
        </p>

        {/* Title */}
        <h1 className="mt-5 font-serif text-4xl font-bold leading-tight tracking-tight md:text-6xl">
          {post.title}
        </h1>

        {/* Article Details */}
        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-muted">
          <span>{fmtDate(post.date)}</span>
          <span>·</span>
          <span>{post.minutes} min read</span>
        </div>

        {/* Featured Image */}
        {post.image && (
          <div className="mt-10 overflow-hidden rounded-2xl">
            <img
              src={post.image}
              alt={post.imageAlt}
              className="h-auto w-full object-cover"
              fetchPriority="high"
            />
          </div>
        )}

        {/* Article Content */}
        <div
          className="prose prose-lg mt-10 max-w-none dark:prose-invert"
          dangerouslySetInnerHTML={{
            __html: post.content,
          }}
        />

      </article>
    </main>
  );
}
