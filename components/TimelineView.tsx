"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronDown, Pencil, Check } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import BatchActionBar from "@/components/BatchActionBar";

interface TimelineEvent {
  id: number;
  title: string;
  description: string | null;
  year: number | null;
  month: number | null;
  timeline?: { id: number; name: string; order: number } | null;
}

interface TimelineInfo {
  id: number;
  name: string;
}

export default function TimelineView({
  events,
  timelines,
  novelId,
}: {
  events: TimelineEvent[];
  timelines: TimelineInfo[];
  novelId: number;
}) {
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const router = useRouter();

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleBatchDelete = async () => {
    const res = await fetch("/api/timeline-events/batch", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: Array.from(selectedIds) }),
    });
    if (res.ok) {
      setSelectedIds(new Set());
      router.refresh();
    }
  };

  const handleClearSelection = () => setSelectedIds(new Set());

  if (events.length === 0) {
    return <EmptyState message="暂无时间线事件，点击右上角添加。" />;
  }

  return (
    <>
      <div className="relative">
        {/* 垂直连线 */}
        <div
          className="absolute left-[19px] top-2 bottom-2 w-0.5 rounded"
          style={{ backgroundColor: "var(--color-border)" }}
        />

        <ul className="space-y-0">
          {events.map((event, i) => {
            const prevEvent = i > 0 ? events[i - 1] : null;
            const showDivider =
              prevEvent && event.timeline?.id !== prevEvent.timeline?.id;

            return (
              <li key={event.id}>
                {/* 年号分隔条 */}
                {showDivider && event.timeline && (
                  <div className="relative flex items-center gap-3 py-3">
                    <div className="relative z-10 shrink-0">
                      <div
                        className="w-[10px] h-[10px] rounded-full"
                        style={{ backgroundColor: "var(--color-accent)" }}
                      />
                    </div>
                    <span
                      className="text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded"
                      style={{
                        backgroundColor: "var(--color-accent-light)",
                        color: "var(--color-accent)",
                      }}
                    >
                      {event.timeline.name}
                    </span>
                  </div>
                )}

                <TimelineItem
                  event={event}
                  novelId={novelId}
                  isLast={i === events.length - 1}
                  selected={selectedIds.has(event.id)}
                  onToggle={toggleSelect}
                />
              </li>
            );
          })}
        </ul>
      </div>

      <BatchActionBar
        selectedCount={selectedIds.size}
        onDelete={handleBatchDelete}
        onClear={handleClearSelection}
        label="事件"
      />
    </>
  );
}

function TimelineItem({
  event,
  novelId,
  isLast,
  selected,
  onToggle,
}: {
  event: TimelineEvent;
  novelId: number;
  isLast: boolean;
  selected: boolean;
  onToggle: (id: number) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const hasDescription =
    event.description && event.description.trim().length > 0;

  return (
    <div className="relative flex gap-3 pb-6">
      {/* 复选框 */}
      <button
        onClick={() => onToggle(event.id)}
        className="relative z-10 shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors mt-0.5"
        style={{
          borderColor: selected ? "var(--color-accent)" : "var(--color-border)",
          backgroundColor: selected ? "var(--color-accent)" : "transparent",
        }}
      >
        {selected && <Check size={12} strokeWidth={3} color="#fff" />}
      </button>

      {/* 时间节点圆点 */}
      <div className="relative z-10 shrink-0 mt-0.5">
        <div
          className="w-[10px] h-[10px] rounded-full border-2"
          style={{
            borderColor: selected ? "var(--color-accent)" : "var(--color-accent)",
            backgroundColor: isLast ? "var(--color-accent)" : "var(--color-bg)",
          }}
        />
      </div>

      {/* 事件内容 */}
      <div className="flex-1 min-w-0">
        <Link
          href={`/novels/${novelId}/timeline-events/${event.id}`}
          className="font-semibold text-sm hover:underline"
          style={{
            color: selected ? "var(--color-accent)" : undefined,
          }}
        >
          {event.title}
        </Link>

        {/* 年月标签 */}
        <span
          className="ml-2 text-xs px-2 py-0.5 rounded-full"
          style={{
            backgroundColor: "var(--color-accent-light)",
            color: "var(--color-accent)",
          }}
        >
          {event.year != null && `${event.year}年`}
          {event.month != null && `${event.month}月`}
        </span>

        {hasDescription && (
          <>
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-xs mt-1 hover:underline"
              style={{ color: "var(--color-text-muted)" }}
            >
              <ChevronDown
                size={12}
                style={{
                  transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 0.2s",
                }}
              />
              {expanded ? "收起" : "展开"}
            </button>

            {expanded && (
              <div
                className="mt-2 rounded-lg border p-3 text-sm leading-relaxed"
                style={{
                  borderColor: "var(--color-border)",
                  color: "var(--color-text-secondary)",
                }}
              >
                {event.description!.split("\n").map((line, i) => (
                  <p key={i} className={i > 0 ? "mt-2" : ""}>
                    {line || " "}
                  </p>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* 编辑按钮 */}
      <Link
        href={`/novels/${novelId}/timeline-events/${event.id}/edit`}
        className="inline-flex items-center gap-1 text-xs hover:underline shrink-0 mt-0.5"
        style={{ color: "var(--color-accent)" }}
      >
        <Pencil size={12} />
        编辑
      </Link>
    </div>
  );
}
