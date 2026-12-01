"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="mx-auto max-w-3xl px-5 py-28 text-center">
      <h1 className="font-serif text-4xl">Something went wrong</h1>
      <p className="mt-4 text-muted">We couldn’t load this category. Please try again.</p>
      <button onClick={reset} className="mt-8 rounded-full bg-accent px-6 py-3 text-sm font-medium text-white">Try again</button>
    </section>
  );
}
