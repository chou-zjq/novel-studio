import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { BookOpen, BarChart3, FileText } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StatisticsPage({ params }: { params: Promise<{ id: string }> }) {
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
      _count: { select: { characters: true, locations: true, organizations: true, timelineEvents: true } },
    },
  });
  if (!novel) notFound();

  const allChapters = novel.volumes.flatMap((v) => v.chapters);
  const totalWords = allChapters.reduce((sum, ch) => sum + (ch.content?.length ?? 0), 0);
  const chaptersWithContent = allChapters.filter((ch) => (ch.content?.length ?? 0) > 0);
  const maxChapterWords = Math.max(...allChapters.map((ch) => ch.content?.length ?? 0), 1);

  // 各卷统计
  const volumeStats = novel.volumes.map((vol) => {
    const words = vol.chapters.reduce((sum, ch) => sum + (ch.content?.length ?? 0), 0);
    const completed = vol.chapters.filter((ch) => ch.status === "completed").length;
    return { id: vol.id, title: vol.title, words, chapterCount: vol.chapters.length, completed };
  });

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="page-title flex items-center gap-2 mb-6">
        <BarChart3 size={24} style={{ color: "var(--color-accent)" }} />
        写作统计
      </h1>

      {/* 总览卡片 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <StatCard icon={<FileText size={18} />} label="总字数" value={totalWords.toLocaleString()} color="var(--color-accent)" />
        <StatCard icon={<BookOpen size={18} />} label="章节数" value={allChapters.length.toString()} color="#10b981" />
        <StatCard label="有内容章节" value={chaptersWithContent.length.toString()} color="#f59e0b" />
        <StatCard label="已完成" value={allChapters.filter((ch) => ch.status === "completed").length.toString()} color="#8b5cf6" />
      </div>

      {/* 字数分布 — 各卷 */}
      <section className="mb-8">
        <h2 className="section-title mb-4">各卷字数</h2>
        <div className="space-y-3">
          {volumeStats.map((vol) => (
            <div key={vol.id}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium">{vol.title}</span>
                <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                  {vol.words.toLocaleString()} 字 · {vol.chapterCount} 章
                  {vol.completed > 0 && ` · ${vol.completed} 已完成`}
                </span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: "var(--color-border)" }}>
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: totalWords > 0 ? `${(vol.words / totalWords) * 100}%` : "0%",
                    backgroundColor: "var(--color-accent)",
                    minWidth: vol.words > 0 ? "4px" : "0",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 章节详情表 */}
      <section>
        <h2 className="section-title mb-4">章节详情</h2>
        <div className="border rounded-lg overflow-hidden" style={{ borderColor: "var(--color-border)" }}>
          <table className="w-full text-sm">
            <thead style={{ backgroundColor: "var(--color-bg-secondary)" }}>
              <tr>
                <th className="text-left px-4 py-2 font-medium" style={{ color: "var(--color-text-muted)" }}>章节</th>
                <th className="text-right px-4 py-2 font-medium" style={{ color: "var(--color-text-muted)" }}>字数</th>
                <th className="text-right px-4 py-2 font-medium hidden sm:table-cell" style={{ color: "var(--color-text-muted)" }}>目标</th>
                <th className="text-right px-4 py-2 font-medium" style={{ color: "var(--color-text-muted)" }}>进度</th>
              </tr>
            </thead>
            <tbody>
              {allChapters.map((ch) => {
                const words = ch.content?.length ?? 0;
                const pct = ch.targetWordCount ? Math.min(100, Math.round((words / ch.targetWordCount) * 100)) : null;
                return (
                  <tr key={ch.id} className="border-t" style={{ borderColor: "var(--color-border)" }}>
                    <td className="px-4 py-2.5">
                      <span className="font-medium">{ch.title}</span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <span style={{ color: words > 0 ? "var(--color-text-primary)" : "var(--color-text-muted)" }}>
                        {words.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right hidden sm:table-cell" style={{ color: "var(--color-text-muted)" }}>
                      {ch.targetWordCount?.toLocaleString() || "-"}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      {pct !== null ? (
                        <span style={{ color: pct >= 100 ? "#10b981" : "var(--color-accent)" }}>
                          {pct}%
                        </span>
                      ) : (
                        <span style={{ color: "var(--color-text-muted)" }}>-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon?: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <div className="border rounded-lg p-4" style={{ borderColor: "var(--color-border)" }}>
      {icon && <div className="mb-2" style={{ color }}>{icon}</div>}
      <div className="text-2xl font-bold mb-0.5">{value}</div>
      <div className="text-xs" style={{ color: "var(--color-text-muted)" }}>{label}</div>
    </div>
  );
}
