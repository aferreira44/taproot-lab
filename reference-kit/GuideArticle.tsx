import type { ReactNode } from "react";

export type GuideArticleProps = {
  children: ReactNode;
};

export function GuideArticle({ children }: GuideArticleProps) {
  return (
    <article className="reference-prose [&_p]:text-muted-foreground mx-auto max-w-2xl space-y-6 [&_h1]:text-2xl [&_h1]:font-semibold [&_h1]:tracking-tight [&_p]:text-sm [&_p]:leading-relaxed">
      {children}
    </article>
  );
}
