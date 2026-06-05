import type { ReactNode } from "react";
import { PackageOpen } from "lucide-react";

interface Props {
  icon?: ReactNode;
  message: string;
  action?: ReactNode;
  children?: ReactNode;
}

export default function EmptyState({
  icon,
  message,
  action,
  children,
}: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div style={{ color: "var(--color-text-muted)" }} className="mb-4">
        {icon || <PackageOpen size={48} strokeWidth={1.5} />}
      </div>
      <p
        className="text-sm mb-4"
        style={{ color: "var(--color-text-muted)" }}
      >
        {message}
      </p>
      {action}
      {children}
    </div>
  );
}
