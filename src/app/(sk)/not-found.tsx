import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
      <span className="mb-5 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-pine-950 text-lime-brand">
        <Compass className="h-8 w-8" strokeWidth={1.7} aria-hidden="true" />
      </span>
      <p className="font-mono text-sm font-semibold uppercase tracking-widest text-olive-800">404</p>
      <h1 className="mt-2 text-h1-fluid font-display font-extrabold text-pine-950">
        Stránka sa nenašla
      </h1>
      <p className="mt-3 text-base text-muted-600">
        Odkaz, na ktorý ste klikli, už neexistuje alebo bol presunutý na novú adresu.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="lime-cta inline-flex min-h-12 items-center gap-2 rounded-full bg-lime-brand px-6 py-3 text-sm font-bold text-pine-950 hover:bg-lime-hover"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Späť na úvod</span>
        </Link>
        <Link
          href="/podujatia/"
          className="inline-flex min-h-12 items-center rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-semibold text-pine-950 hover:bg-stone-100"
        >
          Podujatia
        </Link>
      </div>
    </div>
  );
}
