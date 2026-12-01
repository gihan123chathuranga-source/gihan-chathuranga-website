import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import CategoryIcon from "@/components/CategoryIcon";
import type { CategoryNode } from "@/lib/wp";

const plural = (n: number) => `${n} ${n === 1 ? "article" : "articles"}`;

export default function Categories({ categories }: { categories: CategoryNode[] }) {
  return (
    <section id="categories" className="border-y border-line bg-card py-20 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-[.2em] text-accent">Browse by subject</p>
            <h2 className="mt-3 max-w-xl font-serif text-4xl tracking-tight md:text-5xl">Explore Categories</h2>
          </div>
          <Link href="/blog" className="text-sm font-medium text-accent underline-offset-4 hover:underline">
            View all articles
          </Link>
        </div>

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <li
              key={c.id}
              className="group relative flex min-h-48 flex-col justify-between rounded-2xl border border-line bg-bg/60 p-6 transition duration-300 hover:-translate-y-1 hover:border-accent/40 hover:bg-card hover:shadow-lift"
            >
              <div className="flex items-start justify-between">
                <div className="grid h-12 w-12 place-items-center rounded-full border border-line bg-card text-accent transition duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                  <CategoryIcon name={c.icon} />
                </div>
                <ArrowUpRight size={18} aria-hidden="true" className="text-muted opacity-0 transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent group-hover:opacity-100" />
              </div>

              <div className="mt-8">
                <h3 className="font-serif text-2xl leading-snug">
                  <Link href={`/category/${c.slug}`} className="after:absolute after:inset-0 after:rounded-2xl">
                    {c.name}
                  </Link>
                </h3>
                {c.note && <p className="mt-1.5 text-sm text-muted">{c.note}</p>}
                {c.count !== null && <p className="mt-3 text-xs font-medium text-accent">{plural(c.count)}</p>}

                {c.children.length > 0 && (
                  <ul className="relative z-10 mt-4 flex flex-wrap gap-2" aria-label={`${c.name} subcategories`}>
                    {c.children.map((child) => (
                      <li key={child.id}>
                        <Link
                          href={`/category/${child.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1 text-xs font-medium transition hover:border-accent hover:text-accent"
                        >
                          {child.name}
                          {child.count !== null && <span className="text-muted">{child.count}</span>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
