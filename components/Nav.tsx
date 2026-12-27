"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search, Menu, X, Moon, Sun, ChevronDown } from "lucide-react";
import GoogleTranslate from "@/components/GoogleTranslate";

export type NavCategory = {
  name: string;
  slug: string;
  children: { name: string; slug: string }[];
};

const before = [{ href: "/", label: "Home" }, { href: "/blog", label: "Blog" }];
const after = [{ href: "/about", label: "About" }, { href: "/contact", label: "Contact" }];

const linkCls = "relative text-sm text-muted transition-colors hover:text-ink after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-accent after:transition-all hover:after:w-full";

export default function Nav({ categories = [] }: { categories?: NavCategory[] }) {
  const [open, setOpen] = useState(false);          // mobile menu
  const [catOpen, setCatOpen] = useState(false);    // desktop dropdown
  const [mobileCats, setMobileCats] = useState(false);
  const pathname = usePathname();
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  // Close everything after any navigation
  useEffect(() => {
    setOpen(false);
    setCatOpen(false);
    setMobileCats(false);
  }, [pathname]);

  // Close dropdown on outside click / Escape
  useEffect(() => {
    if (!catOpen) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setCatOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setCatOpen(false); btnRef.current?.focus(); }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [catOpen]);

  const toggleTheme = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
  };

  const closeAll = () => { setCatOpen(false); setOpen(false); };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <Link href="/" className="group flex items-baseline gap-2" aria-label="Gihan Chathuranga home">
          <span className="font-serif text-2xl italic tracking-tight">Gihan</span>
          <span className="font-serif text-2xl tracking-tight text-accent transition-colors group-hover:text-ink">Chathuranga</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {before.map((l) => <Link key={l.href} href={l.href} className={linkCls}>{l.label}</Link>)}

          {/* Categories dropdown (desktop) */}
          <div ref={wrapRef} className="relative">
            <button
              ref={btnRef}
              type="button"
              onClick={() => setCatOpen((v) => !v)}
              aria-expanded={catOpen}
              aria-haspopup="true"
              aria-controls="categories-menu"
              className="flex items-center gap-1 text-sm text-muted transition-colors hover:text-ink"
            >
              Categories
              <ChevronDown size={15} aria-hidden="true" className={`transition-transform duration-200 ${catOpen ? "rotate-180" : ""}`} />
            </button>

            {catOpen && (
              <div id="categories-menu" className="absolute left-1/2 top-full w-[min(46rem,calc(100vw-2rem))] -translate-x-1/2 pt-4">
                <div className="rounded-2xl border border-line bg-card p-6 shadow-lift">
                  <p className="mb-4 text-xs font-medium uppercase tracking-[.2em] text-accent">Browse by subject</p>
                  <ul className="gap-x-8 md:columns-2 lg:columns-3">
                    {categories.map((c) => (
                      <li key={c.slug} className="break-inside-avoid py-0.5">
                        <Link href={`/category/${c.slug}`} onClick={closeAll} className="block rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-bg hover:text-accent">
                          {c.name}
                        </Link>
                        {c.children.length > 0 && (
                          <ul className="ml-3 border-l border-line pl-2">
                            {c.children.map((k) => (
                              <li key={k.slug}>
                                <Link href={`/category/${k.slug}`} onClick={closeAll} className="block rounded-md px-2 py-1 text-sm text-muted transition-colors hover:bg-bg hover:text-accent">
                                  {k.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          {after.map((l) => <Link key={l.href} href={l.href} className={linkCls}>{l.label}</Link>)}
        </nav>

        <div className="flex items-center gap-1">
          <div className="hidden sm:block"><GoogleTranslate /></div>
          <Link href="/search" aria-label="Search" className="grid h-10 w-10 place-items-center rounded-full text-muted transition hover:bg-line/60 hover:text-ink"><Search size={18} /></Link>
          <button onClick={toggleTheme} aria-label="Toggle dark mode" className="grid h-10 w-10 place-items-center rounded-full text-muted transition hover:bg-line/60 hover:text-ink">
            <Moon size={18} className="dark:hidden" /><Sun size={18} className="hidden dark:block" />
          </button>
          <button onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} className="grid h-10 w-10 place-items-center rounded-full md:hidden">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <>
          <div className="border-t border-line px-5 py-3 sm:hidden"><GoogleTranslate /></div>
          <nav className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-line bg-bg/95 px-5 pb-6 pt-2 shadow-lg backdrop-blur md:hidden" aria-label="Mobile">
          {before.map((l) => (
            <Link key={l.href} href={l.href} onClick={closeAll} className="block border-b border-line py-4 font-serif text-2xl transition-colors hover:text-accent">{l.label}</Link>
          ))}

          {/* Categories (mobile accordion) */}
          <div className="border-b border-line">
            <button
              type="button"
              onClick={() => setMobileCats((v) => !v)}
              aria-expanded={mobileCats}
              aria-controls="mobile-categories"
              className="flex w-full items-center justify-between py-4 font-serif text-2xl transition-colors hover:text-accent"
            >
              Categories
              <ChevronDown size={20} aria-hidden="true" className={`transition-transform duration-200 ${mobileCats ? "rotate-180" : ""}`} />
            </button>
            {mobileCats && (
              <ul id="mobile-categories" className="pb-4">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/category/${c.slug}`} onClick={closeAll} className="block py-2.5 text-lg transition-colors hover:text-accent">{c.name}</Link>
                    {c.children.length > 0 && (
                      <ul className="mb-1 ml-3 border-l border-line pl-4">
                        {c.children.map((k) => (
                          <li key={k.slug}>
                            <Link href={`/category/${k.slug}`} onClick={closeAll} className="block py-2 text-base text-muted transition-colors hover:text-accent">{k.name}</Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {after.map((l) => (
            <Link key={l.href} href={l.href} onClick={closeAll} className="block border-b border-line py-4 font-serif text-2xl transition-colors hover:text-accent">{l.label}</Link>
          ))}
          </nav>
        </>
      )}
    </header>
  );
}
