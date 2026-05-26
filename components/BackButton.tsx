import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface Props {
  href: string;
  label?: string;
}

export default function BackButton({ href, label = "返回" }: Props) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-sm transition-colors mb-6 hover:opacity-70"
      style={{ color: "var(--color-text-muted)" }}
    >
      <ArrowLeft size={14} />
      {label}
    </Link>
  );
}
