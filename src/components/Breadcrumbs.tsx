import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { BreadcrumbEntry } from '@/lib/seo';

interface BreadcrumbsProps {
  items: BreadcrumbEntry[];
  label?: string;
}

export function Breadcrumbs({ items, label = 'Breadcrumb' }: BreadcrumbsProps) {
  return (
    <nav aria-label={label} className="mb-6">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-600">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={item.path} className="inline-flex items-center gap-1.5">
              {idx > 0 && (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-stone-300" strokeWidth={2} aria-hidden="true" />
              )}
              {isLast ? (
                <span aria-current="page" className="font-medium text-pine-950">
                  {item.name}
                </span>
              ) : (
                <Link
                  href={item.path}
                  className="hover:text-pine-950 hover:underline underline-offset-4 transition-colors"
                >
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
