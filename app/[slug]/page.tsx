
import { notFound } from "next/navigation";
import { getPost, fmtDate } from "@/lib/wp";

export const revalidate = 300;

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-4xl px-5 py-16 md:px-8">
      <p className="text-sm font-medium uppercase tracking-widest text-accent">
        {post.category}
      </p>

      <h1 className="mt-4 font-serif text-4xl tracking-tight md:text-6xl">
        {post.title}
      </h1>

      <div className="mt-6 text-sm text-muted">
        {fmtDate(post.date)} · {post.minutes} min read
      </div>

      {post.image && (
        <img
          src={post.image}
          alt={post.imageAlt}
          className="mt-10 w-full rounded-xl object-cover"
        />
      )}

      <div
        className="prose prose-lg mt-10 max-w-none"
        dangerouslySetInnerHTML={{
          __html: post.content,
        }}
      />
    </article>
  );
}
