import { CircleHelp } from "lucide-react";
import { Link } from "react-router-dom";

import { focusRingClass } from "@/lib/focus";
import { cn } from "@/lib/utils";

type HelpLinkProps = {
  to: string;
  label: string;
};

export function HelpLink({ to, label }: HelpLinkProps) {
  return (
    <Link
      to={to}
      aria-label={label}
      className={cn(
        focusRingClass,
        "text-secondary inline-flex size-7 shrink-0 items-center justify-center rounded-sm hover:underline",
      )}
    >
      <CircleHelp className="size-4" aria-hidden />
    </Link>
  );
}
