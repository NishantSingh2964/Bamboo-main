"use client";

import { useEffect, useState } from "react";

export type ArticleHeading = {
  id: string;
  title: string;
};

export function ArticleTableOfContents({ headings }: { headings: ArticleHeading[] }) {
  const [activeId, setActiveId] = useState(headings[0]?.id ?? "");

  useEffect(() => {
    const elements = headings
      .map(({ id }) => document.getElementById(id))
      .filter((element): element is HTMLElement => element instanceof HTMLElement);
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleHeading = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visibleHeading) setActiveId(visibleHeading.target.id);
      },
      { rootMargin: "-15% 0px -70% 0px", threshold: 0 },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [headings]);

  if (!headings.length) return null;

  return (
    <aside className="h-fit rounded-2xl border border-primary/10 bg-white p-6 shadow-sm lg:sticky lg:top-28">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">In this story</p>
      <nav aria-label="Article sections" className="mt-4">
        <ol className="space-y-1">
          {headings.map((heading) => (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                aria-current={activeId === heading.id ? "location" : undefined}
                className={`block rounded-r-md border-l-2 px-3 py-2 text-sm leading-6 transition-colors ${
                  activeId === heading.id
                    ? "border-primary bg-leaf/70 font-semibold text-primary"
                    : "border-primary/10 text-muted hover:border-primary/40 hover:text-primary"
                }`}
              >
                {heading.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </aside>
  );
}
