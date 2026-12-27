import { Link } from "react-router-dom";

export type BuildGuideLink = {
  href: string;
  label: string;
};

type BuildGuideLinksProps = {
  links: readonly BuildGuideLink[];
};

export function BuildGuideLinks({ links }: BuildGuideLinksProps) {
  if (links.length === 0) {
    return null;
  }

  return (
    <div className="border-border mt-2 flex flex-col gap-2 border-t pt-3">
      {links.map((link) => (
        <Link
          key={link.href}
          to={link.href}
          className="text-secondary inline-flex items-center gap-1 text-xs font-medium hover:underline"
        >
          {link.label}
        </Link>
      ))}
    </div>
  );
}
