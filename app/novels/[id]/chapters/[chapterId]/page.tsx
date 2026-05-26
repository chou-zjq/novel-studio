import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ArrowLeft, ArrowRight, Pencil } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ChapterDetailPage({
  params,
}: {
  params: Promise<{ id: string; chapterId: string }>;
}) {
  const { id, chapterId } = await params;
  const novelId = parseInt(id);

  const chapter = await db.chapter.findUnique({
    where: { id: parseInt(chapterId) },
  });

  if (!chapter || chapter.novelId !== novelId) notFound();

  // 获取所有章节用于构建前后章导航
  const allChapters = await db.chapter.findMany({
    where: { novelId },
    orderBy: { order: "asc" },
    select: { id: true, title: true, order: true },
  });

  const currentIndex = allChapters.findIndex((c) => c.id === chapter.id);
  const prevChapter = currentIndex > 0 ? allChapters[currentIndex - 1] : null;
  const nextChapter =
    currentIndex < allChapters.length - 1
      ? allChapters[currentIndex + 1]
      : null;

  return (
    <div className="max-w-3xl mx-auto p-6">
      {/* 章节导航条 */}
      <div
        className="flex items-center justify-between pb-4 mb-6 border-b"
        style={{ borderColor: "var(--color-border)" }}
      >
        {prevChapter ? (
          <Link
            href={`/novels/${novelId}/chapters/${prevChapter.id}`}
            className="inline-flex items-center gap-1 text-sm hover:underline"
            style={{ color: "var(--color-accent)" }}
          >
            <ArrowLeft size={14} />
            {prevChapter.title}
          </Link>
        ) : (
          <span />
        )}

        <Link
          href={`/novels/${novelId}/chapters`}
          className="text-sm"
          style={{ color: "var(--color-text-muted)" }}
        >
          目录
        </Link>

        {nextChapter ? (
          <Link
            href={`/novels/${novelId}/chapters/${nextChapter.id}`}
            className="inline-flex items-center gap-1 text-sm hover:underline"
            style={{ color: "var(--color-accent)" }}
          >
            {nextChapter.title}
            <ArrowRight size={14} />
          </Link>
        ) : (
          <span />
        )}
      </div>

      {/* 标题 */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <span
            className="text-sm font-mono"
            style={{ color: "var(--color-text-muted)" }}
          >
            第 {chapter.order || currentIndex + 1} 章
            {chapter.content && (
              <span className="ml-3">
                {chapter.content.length.toLocaleString()} 字
              </span>
            )}
          </span>
          <h1 className="page-title mt-1">{chapter.title}</h1>
        </div>
        <Link
          href={`/novels/${novelId}/chapters/${chapter.id}/edit`}
          className="inline-flex items-center gap-1.5 text-sm hover:underline shrink-0"
          style={{ color: "var(--color-accent)" }}
        >
          <Pencil size={14} />
          编辑
        </Link>
      </div>

      {/* 内容 */}
      {chapter.content ? (
        <article className="max-w-none">
          {chapter.content.split("\n").map((paragraph, i) => (
            <p
              key={i}
              className="text-[17px] leading-relaxed mb-5"
              style={{ color: "var(--color-text-primary)" }}
            >
              {paragraph || " "}
            </p>
          ))}
        </article>
      ) : (
        <p style={{ color: "var(--color-text-muted)" }} className="text-sm py-8">
          暂无内容。
        </p>
      )}

      {/* 底部前后章导航 */}
      <div
        className="flex justify-between mt-12 pt-6 border-t"
        style={{ borderColor: "var(--color-border)" }}
      >
        {prevChapter ? (
          <Link
            href={`/novels/${novelId}/chapters/${prevChapter.id}`}
            className="text-sm hover:underline text-left"
            style={{ color: "var(--color-accent)" }}
          >
            <span
              className="block text-xs mb-0.5"
              style={{ color: "var(--color-text-muted)" }}
            >
              上一章
            </span>
            {prevChapter.title}
          </Link>
        ) : (
          <span />
        )}

        {nextChapter ? (
          <Link
            href={`/novels/${novelId}/chapters/${nextChapter.id}`}
            className="text-sm hover:underline text-right"
            style={{ color: "var(--color-accent)" }}
          >
            <span
              className="block text-xs mb-0.5"
              style={{ color: "var(--color-text-muted)" }}
            >
              下一章
            </span>
            {nextChapter.title}
          </Link>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
