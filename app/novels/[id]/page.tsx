import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Pencil, Users, Globe, BookOpen, Clock, Plus, ArrowRight, Download, FileText, MapPin, Building2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NovelDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const novelId = parseInt(id);

  const novel = await db.novel.findUnique({
    where: { id: novelId },
    include: {
      locations: {
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { id: true, name: true, type: true },
      },
      organizations: {
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { id: true, name: true, type: true },
      },
      characters: {
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { id: true, name: true, alignment: true },
      },
      worldSettings: {
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { id: true, name: true },
      },
      chapters: {
        orderBy: { order: "desc" },
        take: 3,
        select: { id: true, title: true, order: true },
      },
      timelineEvents: {
        orderBy: { createdAt: "desc" },
        take: 3,
        select: {
          id: true,
          title: true,
          year: true,
          month: true,
          timeline: { select: { name: true } },
        },
      },
      _count: {
        select: {
          characters: true,
          worldSettings: true,
          chapters: true,
          timelineEvents: true,
          locations: true,
          organizations: true,
        },
      },
    },
  });

  if (!novel) notFound();

  const { characters, worldSettings, chapters, timelineEvents, locations, organizations, _count } = novel;

  const stats = [
    {
      icon: <Users size={18} />,
      label: "角色",
      count: _count.characters,
      href: `/novels/${novelId}/characters`,
    },
    {
      icon: <Globe size={18} />,
      label: "世界观",
      count: _count.worldSettings,
      href: `/novels/${novelId}/world-settings`,
    },
    {
      icon: <BookOpen size={18} />,
      label: "章节",
      count: _count.chapters,
      href: `/novels/${novelId}/chapters`,
    },
    {
      icon: <Clock size={18} />,
      label: "时间线",
      count: _count.timelineEvents,
      href: `/novels/${novelId}/timeline-events`,
    },
    {
      icon: <MapPin size={18} />,
      label: "地点",
      count: _count.locations,
      href: `/novels/${novelId}/locations`,
    },
    {
      icon: <Building2 size={18} />,
      label: "组织",
      count: _count.organizations,
      href: `/novels/${novelId}/organizations`,
    },
  ];

  return (
    <div className="max-w-3xl mx-auto p-6">
      {/* 标题 */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="page-title">{novel.title}</h1>
          {novel.description && (
            <p className="mt-2" style={{ color: "var(--color-text-secondary)" }}>
              {novel.description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-4">
          <a
            href={`/api/novels/${novel.id}/export`}
            className="btn-ghost"
            title="导出 JSON"
          >
            <Download size={13} />
            JSON
          </a>
          <a
            href={`/api/novels/${novel.id}/export/markdown`}
            className="btn-ghost"
            title="导出 Markdown"
          >
            <FileText size={13} />
            MD
          </a>
          <Link
            href={`/novels/${novel.id}/edit`}
            className="btn-ghost"
          >
            <Pencil size={13} />
            编辑
          </Link>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="border rounded-lg p-4 transition-colors hover:border-[var(--color-accent)]"
            style={{ borderColor: "var(--color-border)" }}
          >
            <div
              className="mb-2"
              style={{ color: "var(--color-accent)" }}
            >
              {s.icon}
            </div>
            <div className="text-2xl font-bold mb-0.5">{s.count}</div>
            <div
              className="text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              {s.label}
            </div>
          </Link>
        ))}
      </div>

      {/* 最近更新 */}
      <div className="grid gap-6">
        {/* 角色 */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h2 className="section-title">角色</h2>
            <div className="flex items-center gap-2">
              <Link
                href={`/novels/${novelId}/characters/new`}
                className="btn-primary text-xs"
              >
                <Plus size={13} />
                添加
              </Link>
              <Link
                href={`/novels/${novelId}/characters`}
                className="btn-ghost text-xs"
              >
                全部
                <ArrowRight size={12} />
              </Link>
            </div>
          </div>
          {characters.length === 0 ? (
            <EmptyHint>暂无角色</EmptyHint>
          ) : (
            <ItemList>
              {characters.map((c) => (
                <ItemCard
                  key={c.id}
                  href={`/novels/${novelId}/characters/${c.id}`}
                  title={c.name}
                  meta={c.alignment ?? undefined}
                />
              ))}
            </ItemList>
          )}
        </section>

        {/* 世界观 */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h2 className="section-title">世界观</h2>
            <div className="flex items-center gap-2">
              <Link
                href={`/novels/${novelId}/world-settings/new`}
                className="btn-primary text-xs"
              >
                <Plus size={13} />
                添加
              </Link>
              <Link
                href={`/novels/${novelId}/world-settings`}
                className="btn-ghost text-xs"
              >
                全部
                <ArrowRight size={12} />
              </Link>
            </div>
          </div>
          {worldSettings.length === 0 ? (
            <EmptyHint>暂无世界观设定</EmptyHint>
          ) : (
            <ItemList>
              {worldSettings.map((s) => (
                <ItemCard
                  key={s.id}
                  href={`/novels/${novelId}/world-settings/${s.id}`}
                  title={s.name}
                />
              ))}
            </ItemList>
          )}
        </section>

        {/* 章节 */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h2 className="section-title">章节</h2>
            <div className="flex items-center gap-2">
              <Link
                href={`/novels/${novelId}/chapters/new`}
                className="btn-primary text-xs"
              >
                <Plus size={13} />
                添加
              </Link>
              <Link
                href={`/novels/${novelId}/chapters`}
                className="btn-ghost text-xs"
              >
                全部
                <ArrowRight size={12} />
              </Link>
            </div>
          </div>
          {chapters.length === 0 ? (
            <EmptyHint>暂无章节</EmptyHint>
          ) : (
            <ItemList>
              {chapters.map((ch) => (
                <ItemCard
                  key={ch.id}
                  href={`/novels/${novelId}/chapters/${ch.id}`}
                  title={ch.title}
                  prefix={`#${ch.order}`}
                />
              ))}
            </ItemList>
          )}
        </section>

        {/* 时间线 */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h2 className="section-title">时间线</h2>
            <div className="flex items-center gap-2">
              <Link
                href={`/novels/${novelId}/timeline-events/new`}
                className="btn-primary text-xs"
              >
                <Plus size={13} />
                添加
              </Link>
              <Link
                href={`/novels/${novelId}/timeline-events`}
                className="btn-ghost text-xs"
              >
                全部
                <ArrowRight size={12} />
              </Link>
            </div>
          </div>
          {timelineEvents.length === 0 ? (
            <EmptyHint>暂无时间线事件</EmptyHint>
          ) : (
            <ItemList>
              {timelineEvents.map((ev) => (
                <ItemCard
                  key={ev.id}
                  href={`/novels/${novelId}/timeline-events/${ev.id}`}
                  title={ev.title}
                  prefix={
                    ev.year != null
                      ? `${ev.timeline?.name ?? ""} · ${ev.year}年${ev.month != null ? `${ev.month}月` : ""}`
                      : undefined
                  }
                />
              ))}
            </ItemList>
          )}
        </section>
      </div>
    </div>
  );
}

// ---- 内联小组件 ----

function EmptyHint({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm py-2" style={{ color: "var(--color-text-muted)" }}>
      {children}
    </p>
  );
}

function ItemList({ children }: { children: React.ReactNode }) {
  return <ul className="space-y-1.5">{children}</ul>;
}

function ItemCard({
  href,
  title,
  prefix,
  meta,
}: {
  href: string;
  title: string;
  prefix?: string;
  meta?: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="block border rounded-lg p-3 transition-colors hover:border-[var(--color-accent)]"
        style={{ borderColor: "var(--color-border)" }}
      >
        <div className="flex items-center gap-2">
          {prefix && (
            <span
              className="text-xs shrink-0"
              style={{ color: "var(--color-text-muted)" }}
            >
              {prefix}
            </span>
          )}
          <span className="font-medium text-sm truncate">{title}</span>
          {meta && (
            <span
              className="text-xs px-1.5 py-0.5 rounded-full shrink-0"
              style={{
                backgroundColor: "var(--color-accent-light)",
                color: "var(--color-accent)",
              }}
            >
              {meta}
            </span>
          )}
        </div>
      </Link>
    </li>
  );
}
