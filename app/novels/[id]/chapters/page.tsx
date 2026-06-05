import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Plus, ChevronRight, BookOpen, FolderOpen, Pencil } from "lucide-react";
import EmptyState from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export default async function ChaptersPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const novelId = parseInt(id);

  const novel = await db.novel.findUnique({
    where: { id: novelId },
    include: {
      volumes: {
        orderBy: { order: "asc" },
        include: {
          chapters: {
            orderBy: { order: "asc" },
          },
        },
      },
    },
  });

  if (!novel) notFound();

  const allChapters = novel.volumes.flatMap((v) => v.chapters);
  const totalWords = allChapters.reduce((sum, ch) => {
    return sum + (ch.content ? ch.content.length : 0);
  }, 0);

  // 没有卷且没有章节时显示空状态
  if (novel.volumes.length === 0 && allChapters.length === 0) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <h1 className="page-title mb-6">剧情大纲</h1>
        <EmptyState message="还没有任何卷和章节，先创建一个卷开始吧。">
          <Link href={`/novels/${novelId}/volumes/new`} className="btn-primary">
            <Plus size={15} />
            创建第一卷
          </Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">剧情大纲</h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-text-muted)" }}>
            {novel.volumes.length} 卷 · {allChapters.length} 章 · 共{" "}
            {totalWords.toLocaleString()} 字
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/novels/${novelId}/volumes/new`}
            className="btn-ghost text-xs"
          >
            <Plus size={13} />
            新卷
          </Link>
          <Link
            href={`/novels/${novelId}/chapters/new`}
            className="btn-primary"
          >
            <Plus size={15} />
            添加章节
          </Link>
        </div>
      </div>

      {/* 按卷分组 */}
      <div className="space-y-6">
        {novel.volumes.map((volume) => {
          const volWords = volume.chapters.reduce((sum, ch) => {
            return sum + (ch.content ? ch.content.length : 0);
          }, 0);

          return (
            <section key={volume.id}>
              {/* 卷标题栏 */}
              <div
                className="flex items-center gap-3 mb-2 pb-2 border-b"
                style={{ borderColor: "var(--color-border)" }}
              >
                <FolderOpen
                  size={18}
                  style={{ color: "var(--color-accent)" }}
                />
                <h2 className="section-title flex-1">{volume.title}</h2>
                <span
                  className="text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {volume.chapters.length} 章 · {volWords.toLocaleString()} 字
                </span>
                <Link
                  href={`/novels/${novelId}/volumes/${volume.id}/edit`}
                  className="btn-ghost text-xs"
                >
                  <Pencil size={12} />
                  编辑
                </Link>
                <Link
                  href={`/novels/${novelId}/chapters/new?volumeId=${volume.id}`}
                  className="btn-ghost text-xs"
                >
                  <Plus size={12} />
                  添加章节
                </Link>
              </div>

              {/* 章节列表 */}
              {volume.chapters.length === 0 ? (
                <p
                  className="text-sm py-3 pl-9"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  此卷下暂无章节
                </p>
              ) : (
                <ul className="space-y-0">
                  {volume.chapters.map((ch) => (
                    <li key={ch.id}>
                      <Link
                        href={`/novels/${novelId}/chapters/${ch.id}`}
                        className="flex items-center gap-3 py-2.5 pl-9 pr-2 rounded-md transition-colors hover:bg-[var(--color-bg-secondary)] group"
                      >
                        <BookOpen
                          size={14}
                          className="shrink-0"
                          style={{ color: "var(--color-text-muted)" }}
                        />
                        <span className="font-medium text-sm flex-1 truncate group-hover:underline">
                          {ch.title}
                        </span>
                        {ch.content && (
                          <span
                            className="text-xs shrink-0"
                            style={{ color: "var(--color-text-muted)" }}
                          >
                            {ch.content.length.toLocaleString()} 字
                          </span>
                        )}
                        <ChevronRight
                          size={14}
                          className="shrink-0"
                          style={{ color: "var(--color-text-muted)" }}
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
