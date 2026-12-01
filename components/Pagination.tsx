import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

export default function Pagination({
  basePath, page, totalPages,
}: { basePath: string; page: number; totalPages: number }) {
  if (totalPages <= 1) return null;
  const href = (p: number) => (p <= 1 ? basePath : `${basePath}?page=${p}`);
  const btn = "inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-medium transition hover:border-accent hover:text-accent";

  return (
    <nav aria-label="Pagination" className="mt-16 flex items-center justify-between gap-4 border-t border-line pt-8">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className={btn}><ArrowLeft size={16} aria-hidden="true" /> Newer</Link>
      ) : <span />}
      <p className="text-sm text-muted">Page {page} of {totalPages}</p>
      {page < totalPages ? (
        <Link href={href(page + 1)} rel="next" className={btn}>Older <ArrowRight size={16} aria-hidden="true" /></Link>
      ) : <span />}
    </nav>
  );
}
