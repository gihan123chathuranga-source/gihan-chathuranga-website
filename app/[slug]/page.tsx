
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getPost, fmtDate } from "@/lib/wp";

export const revalidate = 300;

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

// SEO Metadata from WordPress Yoast SEO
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
  const seo = post.seo;

  // Always use the frontend URL for canonical and Open Graph URL
  const pageUrl = `${siteUrl}/${post.slug}`;

  const seoTitle = seo?.title || post.title;
  const seoDescription = seo?.description || post.excerpt;

  const ogTitle = seo?.ogTitle || seoTitle;
  const ogDescription = seo?.ogDescription || seoDescription;
  const ogImage = seo?.ogImage || post.image;

  const twitterTitle = seo?.twitterTitle || seoTitle;
  const twitterDescription = seo?.twitterDescription || seoDescription;
  const twitterImage = seo?.twitterImage || ogImage;

  return {
    title: seoTitle,
    description: seoDescription,

    alternates: {
      canonical: pageUrl,
    },

    openGraph: {
      title: ogTitle,
      description: ogDescription,
      type: "article",
      url: pageUrl,
      publishedTime: post.date,
      images: ogImage ? [ogImage] : [],
    },

    twitter: {
      card: twitterImage ? "summary_large_image" : "summary",
      title: twitterTitle,
      description: twitterDescription,
      images: twitterImage ? [twitterImage] : [],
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
          <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-2xl">
            <Image
              src={post.image}
              alt={post.imageAlt || post.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 896px"
              className="object-cover"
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
