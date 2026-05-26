import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Plus, Settings } from "lucide-react";
import TimelineView from "@/components/TimelineView";
import EmptyState from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export default async function TimelinePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ timelineId?: string }>;
}) {
  const { id } = await params;
  const { timelineId: tlParam } = await searchParams;
  const novelId = parseInt(id);
  const filterTimelineId = tlParam ? parseInt(tlParam) : null;

  // 获取年号列表
  const timelines = await db.timeline.findMany({
    where: { novelId },
    orderBy: { order: "asc" },
  });

  // 获取事件列表（按全局排序），可选按年号筛选
  const events = await db.timelineEvent.findMany({
    where: {
      novelId,
      ...(filterTimelineId && { timelineId: filterTimelineId }),
    },
    include: { timeline: { select: { id: true, name: true, order: true } } },
    orderBy: [
      { timeline: { order: "asc" } },
      { year: "asc" },
      { month: "asc" },
      { order: "asc" },
      { createdAt: "asc" },
    ],
  });

  // 验证小说存在
  if (timelines.length === 0 && events.length === 0) {
    const novel = await db.novel.findUnique({ where: { id: novelId } });
    if (!novel) notFound();
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      {/* 页头 */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title">时间线</h1>
        <div className="flex items-center gap-2">
          <Link
            href={`/novels/${novelId}/timeline-events/timelines/new`}
            className="btn-ghost"
          >
            <Settings size={14} />
            管理年号
          </Link>
          <Link
            href={`/novels/${novelId}/timeline-events/new${filterTimelineId ? `?timelineId=${filterTimelineId}` : ""}`}
            className="btn-primary"
          >
            <Plus size={15} />
            添加事件
          </Link>
        </div>
      </div>

      {/* 年号标签栏 */}
      {timelines.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          <Link
            href={`/novels/${novelId}/timeline-events`}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors border ${
              !filterTimelineId
                ? "text-white border-transparent"
                : ""
            }`}
            style={
              !filterTimelineId
                ? { backgroundColor: "var(--color-accent)", borderColor: "var(--color-accent)" }
                : { borderColor: "var(--color-border)", color: "var(--color-text-secondary)" }
            }
          >
            全部
          </Link>
          {timelines.map((tl) => {
            const isActive = filterTimelineId === tl.id;
            return (
              <Link
                key={tl.id}
                href={`/novels/${novelId}/timeline-events?timelineId=${tl.id}`}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                  isActive
                    ? "text-white border-transparent"
                    : ""
                }`}
                style={
                  isActive
                    ? { backgroundColor: "var(--color-accent)", borderColor: "var(--color-accent)" }
                    : { borderColor: "var(--color-border)", color: "var(--color-text-secondary)" }
                }
              >
                {tl.name}
              </Link>
            );
          })}
          <Link
            href={`/novels/${novelId}/timeline-events/timelines/new`}
            className="px-3 py-1.5 rounded-full text-sm border-dashed border hover:border-[var(--color-accent)] transition-colors"
            style={{
              borderColor: "var(--color-border)",
              color: "var(--color-text-muted)",
            }}
          >
            + 新年号
          </Link>
        </div>
      )}

      {/* 统一时间线 */}
      {events.length > 0 ? (
        <TimelineView
          events={events}
          timelines={timelines}
          novelId={novelId}
        />
      ) : timelines.length === 0 ? (
        <EmptyState
          message="暂无年号和事件，请先创建年号再添加事件。"
          action={
            <Link
              href={`/novels/${novelId}/timeline-events/timelines/new`}
              className="form-btn-primary"
            >
              创建第一个年号
            </Link>
          }
        />
      ) : (
        <EmptyState message="该年号下暂无事件，点击右上角添加。" />
      )}
    </div>
  );
}
