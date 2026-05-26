"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Globe,
  BookOpen,
  Clock,
  ArrowLeft,
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

interface SidebarProps {
  novelId: number;
  novelTitle: string;
}

const navItems = [
  { href: "", label: "仪表盘", icon: LayoutDashboard },
  { href: "/characters", label: "角色", icon: Users },
  { href: "/world-settings", label: "世界观", icon: Globe },
  { href: "/chapters", label: "大纲", icon: BookOpen },
  { href: "/timeline-events", label: "时间线", icon: Clock },
];

export default function Sidebar({ novelId, novelTitle }: SidebarProps) {
  const pathname = usePathname();
  const base = `/novels/${novelId}`;

  return (
    <aside
      className="w-56 shrink-0 h-screen sticky top-0 flex flex-col border-r overflow-y-auto"
      style={{
        borderColor: "var(--color-border)",
        backgroundColor: "var(--color-bg-secondary)",
      }}
    >
      {/* 小说标题 */}
      <div className="px-4 pt-5 pb-3">
        <Link
          href="/novels"
          className="inline-flex items-center gap-1 text-sm mb-2 hover:underline"
          style={{ color: "var(--color-text-muted)" }}
        >
          <ArrowLeft size={14} />
          返回列表
        </Link>
        <h2
          className="font-bold text-base truncate"
          style={{ color: "var(--color-text-primary)" }}
          title={novelTitle}
        >
          {novelTitle}
        </h2>
      </div>

      {/* 导航菜单 */}
      <nav className="flex-1 px-3 space-y-0.5">
        {navItems.map((item) => {
          const href = item.href ? `${base}${item.href}` : base;
          const isActive =
            item.href === ""
              ? pathname === base
              : pathname.startsWith(`${base}${item.href}`);

          return (
            <Link
              key={item.href}
              href={href}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
              style={{
                backgroundColor: isActive ? "var(--color-accent-light)" : "transparent",
                color: isActive
                  ? "var(--color-accent)"
                  : "var(--color-text-secondary)",
              }}
            >
              <item.icon size={17} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* 底部主题切换 */}
      <div
        className="px-4 py-4 border-t mt-auto"
        style={{ borderColor: "var(--color-border)" }}
      >
        <ThemeToggle />
      </div>
    </aside>
  );
}
