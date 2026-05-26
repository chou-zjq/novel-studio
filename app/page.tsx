import Link from "next/link";
import { db } from "@/lib/db";
import { Plus, BookOpen, Users, Globe, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const novels = await db.novel.findMany({
    orderBy: { updatedAt: "desc" },
    take: 5,
    include: {
      _count: {
        select: {
          characters: true,
          worldSettings: true,
          chapters: true,
          timelineEvents: true,
        },
      },
    },
  });

  const totalNovels = await db.novel.count();

  if (novels.length === 0) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-6">
        <div className="text-center max-w-md">
          <BookOpen
            size={48}
            className="mx-auto mb-6"
            style={{ color: "var(--color-text-muted)" }}
          />
          <h1 className="page-title mb-3">Novel Studio</h1>
          <p className="mb-8 leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
            开始你的创作之旅。创建世界观、设计角色、编织时间线 —— 一切从这里开始。
          </p>
          <Link href="/novels/new" className="btn-primary text-base px-6 py-3">
            <Plus size={18} />
            创建第一部小说
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="page-title mb-1">创作空间</h1>
        <p style={{ color: "var(--color-text-secondary)" }}>
          {totalNovels} 部小说
        </p>
      </div>

      <div className="mb-8">
        <Link href="/novels/new" className="btn-primary">
          <Plus size={15} />
          新建小说
        </Link>
      </div>

      <section>
        <h2 className="section-title mb-4">最近项目</h2>
        <div className="grid gap-3">
          {novels.map((novel) => (
            <Link
              key={novel.id}
              href={`/novels/${novel.id}`}
              className="block border rounded-lg p-5 transition-colors hover:border-[var(--color-accent)]"
              style={{ borderColor: "var(--color-border)" }}
            >
              <h3 className="text-lg font-semibold mb-1">{novel.title}</h3>
              {novel.description && (
                <p
                  className="text-sm mb-3 line-clamp-1"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  {novel.description}
                </p>
              )}
              <div
                className="flex items-center gap-4 text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                <span className="inline-flex items-center gap-1">
                  <Users size={12} />
                  {novel._count.characters} 角色
                </span>
                <span className="inline-flex items-center gap-1">
                  <Globe size={12} />
                  {novel._count.worldSettings} 设定
                </span>
                <span className="inline-flex items-center gap-1">
                  <BookOpen size={12} />
                  {novel._count.chapters} 章节
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock size={12} />
                  {novel._count.timelineEvents} 事件
                </span>
              </div>
            </Link>
          ))}
        </div>

        {totalNovels > 5 && (
          <div className="mt-4 text-center">
            <Link href="/novels" className="btn-ghost">
              查看全部 {totalNovels} 部小说
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
