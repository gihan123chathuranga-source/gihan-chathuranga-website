export default async function ArticlePage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;

  const post = await getPost(slug);

  if (!post) notFound();

  // Check whether post belongs to this category
  const categoryExists = post.categories?.some(
    (cat) => cat.slug === category
  );

  if (!categoryExists) notFound();

  return (
    // ඔයාගේ කලින් Article UI එක මෙතනම තියාගන්න
    <article>
      <h1>{post.title}</h1>
    </article>
  );
}
