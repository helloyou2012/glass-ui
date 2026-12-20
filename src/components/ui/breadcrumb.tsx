import { ChevronRight } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';

export interface BreadcrumbItem {
  label: ReactNode;
  href?: string;
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="面包屑">
      <ol className="flex flex-wrap items-center gap-1 text-[13px]">
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <Fragment key={i}>
              <li>
                {it.href && !last ? (
                  <a href={it.href} className="focus-ring rounded text-muted transition-colors hover:text-fg">
                    {it.label}
                  </a>
                ) : (
                  <span aria-current={last ? 'page' : undefined} className={last ? 'font-medium' : 'text-muted'}>
                    {it.label}
                  </span>
                )}
              </li>
              {!last && <ChevronRight className="size-3.5 text-muted/60" aria-hidden />}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
