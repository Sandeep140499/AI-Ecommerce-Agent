
import type { ReactNode } from "react";

interface Props {
  title: string;
  description: string;
  actions?: ReactNode;
}

export default function PageHeader({
  title,
  description,
  actions,
}: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          {title}
        </h1>
        <p className="text-sm text-slate-500 mt-2">
          {description}
        </p>
      </div>
      {actions}
    </div>
  );
}
