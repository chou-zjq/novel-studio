"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Check } from "lucide-react";
import StaggerList from "@/components/StaggerList";
import EmptyState from "@/components/EmptyState";
import BatchActionBar from "@/components/BatchActionBar";

interface Chapter {
  id: number;
  title: string;
  content: string | null;
  order: number;
}

export default function ChapterList({
  chapters,
  novelId,
}: {
  chapters: Chapter[];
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
    const res = await fetch("/api/chapters/batch", {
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

  if (chapters.length === 0) {
    return <EmptyState message="暂无章节，点击右上角添加。" />;
  }

  return (
    <>
      <StaggerList>
        {chapters.map((ch, i) => {
          const selected = selectedIds.has(ch.id);
          return (
            <div key={ch.id} className="flex items-center gap-3">
              {/* 复选框 */}
              <button
                onClick={() => toggleSelect(ch.id)}
                className="shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors"
                style={{
                  borderColor: selected
                    ? "var(--color-accent)"
                    : "var(--color-border)",
                  backgroundColor: selected
                    ? "var(--color-accent)"
                    : "transparent",
                }}
              >
                {selected && (
                  <Check size={12} strokeWidth={3} color="#fff" />
                )}
              </button>

              {/* 章节卡片 */}
              <Link
                href={`/novels/${novelId}/chapters/${ch.id}`}
                className="flex-1 flex items-start gap-4 py-3 border-b transition-colors group"
                style={{
                  borderColor: selected
                    ? "var(--color-accent)"
                    : "var(--color-border)",
                }}
              >
                <span
                  className="text-lg font-mono shrink-0 w-10 text-right pt-0.5"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {ch.order || i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <span className="font-medium group-hover:underline">
                    {ch.title}
                  </span>
                  {ch.content && (
                    <p
                      className="text-sm mt-0.5 line-clamp-1"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      {ch.content}
                    </p>
                  )}
                </div>
                <ChevronRight
                  size={16}
                  className="shrink-0 mt-1.5"
                  style={{ color: "var(--color-text-muted)" }}
                />
              </Link>
            </div>
          );
        })}
      </StaggerList>

      <BatchActionBar
        selectedCount={selectedIds.size}
        onDelete={handleBatchDelete}
        onClear={handleClearSelection}
        label="章节"
      />
    </>
  );
}
