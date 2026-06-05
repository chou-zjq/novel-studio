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
  PenLine,
  MapPin,
  Building2,
  Sparkles,
  BarChart3,
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

interface SidebarProps {
  novelId: number;
  novelTitle: string;
  pendingCount?: number;
}

// 创作组：内容录入相关
const writeGroup = [
  { href: "/write", label: "创作中心", icon: PenLine },
  { href: "/characters", label: "角色", icon: Users },
  { href: "/world-settings", label: "世界观", icon: Globe },
  { href: "/chapters", label: "大纲", icon: BookOpen },
];

export default function Sidebar({ novelId, novelTitle, pendingCount = 0 }: SidebarProps) {
  // 总览组（组件内部才能访问 pendingCount）
  const overviewGroup = [
    { href: "", label: "仪表盘", icon: LayoutDashboard },
    { href: "/pending", label: "待确认", icon: Sparkles, badge: pendingCount },
    { href: "/timeline-events", label: "时间线", icon: Clock },
    { href: "/statistics", label: "统计", icon: BarChart3 },
    { href: "/locations", label: "地点", icon: MapPin },
    { href: "/organizations", label: "组织", icon: Building2 },
  ];
  const pathname = usePathname();
  const base = `/novels/${novelId}`;

  const isActive = (href: string) => {
    if (href === "") return pathname === base;
    return pathname.startsWith(`${base}${href}`);
  };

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
      <nav className="flex-1 px-3 space-y-4 overflow-y-auto">
        {/* 创作组 */}
        <div>
          <div
            className="px-3 py-1 text-xs font-medium uppercase tracking-wider"
            style={{ color: "var(--color-text-muted)" }}
          >
            创作
          </div>
          <div className="space-y-0.5">
            {writeGroup.map((item) => (
              <NavItem
                key={item.href}
                href={`${base}${item.href}`}
                icon={<item.icon size={17} />}
                label={item.label}
                active={isActive(item.href)}
              />
            ))}
          </div>
        </div>

        {/* 总览组 */}
        <div>
          <div
            className="px-3 py-1 text-xs font-medium uppercase tracking-wider"
            style={{ color: "var(--color-text-muted)" }}
          >
            总览
          </div>
          <div className="space-y-0.5">
            {overviewGroup.map((item) => (
              <NavItem
                key={item.href}
                href={item.href ? `${base}${item.href}` : base}
                icon={<item.icon size={17} />}
                label={item.label}
                active={isActive(item.href)}
                badge={item.badge}
              />
            ))}
          </div>
        </div>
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

function NavItem({
  href,
  icon,
  label,
  active,
  badge,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active: boolean;
  badge?: number | boolean;
}) {
  const badgeNum = typeof badge === "number" ? badge : 0;
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
      style={{
        backgroundColor: active ? "var(--color-accent-light)" : "transparent",
        color: active
          ? "var(--color-accent)"
          : "var(--color-text-secondary)",
      }}
    >
      {icon}
      <span className="flex-1">{label}</span>
      {badgeNum > 0 && (
        <span
          className="text-xs px-1.5 py-0.5 rounded-full font-bold"
          style={{ backgroundColor: "var(--color-accent)", color: "#fff" }}
        >
          {badgeNum}
        </span>
      )}
    </Link>
  );
}
