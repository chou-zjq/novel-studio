import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Plus } from "lucide-react";
import ChapterList from "@/components/ChapterList";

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
      chapters: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          title: true,
          content: true,
          order: true,
        },
      },
    },
  });

  if (!novel) notFound();

  const totalWords = novel.chapters.reduce((sum, ch) => {
    return sum + (ch.content ? ch.content.length : 0);
  }, 0);

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">剧情大纲</h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-text-muted)" }}>
            {novel.chapters.length} 章 · 共 {totalWords.toLocaleString()} 字
          </p>
        </div>
        <Link
          href={`/novels/${novelId}/chapters/new`}
          className="btn-primary"
        >
          <Plus size={15} />
          添加章节
        </Link>
      </div>

      <ChapterList chapters={novel.chapters} novelId={novelId} />
    </div>
  );
}
