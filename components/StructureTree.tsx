"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight, BookOpen, FolderOpen, Plus, GripVertical } from "lucide-react";

interface ChapterInfo {
  id: number;
  title: string;
  order: number;
  status?: string | null;
}

interface VolumeInfo {
  id: number;
  title: string;
  chapters: ChapterInfo[];
}

interface StructureTreeProps {
  novelId: number;
  currentChapterId?: number;
  onSelectChapter?: (chapterId: number) => void;
}

export default function StructureTree({ novelId, currentChapterId, onSelectChapter }: StructureTreeProps) {
  const [volumes, setVolumes] = useState<VolumeInfo[]>([]);
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [dragging, setDragging] = useState<{ chapterId: number; volumeId: number } | null>(null);
  const [dropTarget, setDropTarget] = useState<{ chapterId: number; position: "before" | "after" } | null>(null);
  const [volDragTarget, setVolDragTarget] = useState<number | null>(null);

  const fetchVolumes = useCallback(() => {
    fetch(`/api/novels/${novelId}/volumes`)
      .then((r) => r.json())
      .then((data) => { setVolumes(data); setLoading(false); });
  }, [novelId]);

  useEffect(() => { fetchVolumes(); }, [fetchVolumes]);

  const toggleCollapse = (volId: number) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(volId)) next.delete(volId);
      else next.add(volId);
      return next;
    });
  };

  // 拖拽处理
  const handleDragStart = (ch: ChapterInfo, volId: number) => {
    setDragging({ chapterId: ch.id, volumeId: volId });
  };

  const handleDragOver = (e: React.DragEvent, ch: ChapterInfo) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    // 判断鼠标在上半还是下半，决定插入位置
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const y = e.clientY - rect.top;
    setDropTarget({ chapterId: ch.id, position: y < rect.height / 2 ? "before" : "after" });
  };

  const handleDragLeave = () => {
    setDropTarget(null);
  };

  const handleDrop = async (targetCh: ChapterInfo, targetVolId: number) => {
    if (!dragging || dragging.chapterId === targetCh.id) {
      setDragging(null);
      setDropTarget(null);
      return;
    }

    const isCrossVolume = dragging.volumeId !== targetVolId;

    // 构建新的排序列表
    const updatedVolumes = volumes.map((vol) => {
      let chapters = [...vol.chapters];

      // 从源卷中移除拖拽的章节
      const dragIdx = chapters.findIndex((c) => c.id === dragging.chapterId);
      if (dragIdx !== -1) {
        const [dragged] = chapters.splice(dragIdx, 1);
        // 如果这是目标卷，也插入章节
        if (vol.id === targetVolId) {
          let targetIdx = chapters.findIndex((c) => c.id === targetCh.id);
          if (dropTarget?.position === "after") targetIdx++;
          chapters.splice(targetIdx, 0, dragged);
        }
        return { ...vol, chapters };
      }

      // 目标卷中插入跨卷拖来的章节（从其他卷拖入）
      if (vol.id === targetVolId && isCrossVolume) {
        // 在源卷中找到拖拽的章节数据
        const sourceVol = volumes.find((v) => v.id === dragging.volumeId);
        const draggedChapter = sourceVol?.chapters.find((c) => c.id === dragging.chapterId);
        if (draggedChapter) {
          let targetIdx = chapters.findIndex((c) => c.id === targetCh.id);
          if (dropTarget?.position === "after") targetIdx++;
          chapters.splice(targetIdx, 0, { ...draggedChapter, volumeId: targetVolId } as ChapterInfo);
        }
        return { ...vol, chapters };
      }

      return vol;
    });

    // 立即更新 UI（乐观更新）
    setVolumes(updatedVolumes as VolumeInfo[]);

    // 跨卷移动：更新章节的 volumeId
    if (isCrossVolume) {
      await fetch(`/api/chapters/${dragging.chapterId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ volumeId: targetVolId }),
      });
    }

    // 发送新顺序到服务端（目标卷）
    const flatVol = updatedVolumes.find((v) => v.id === targetVolId);
    if (flatVol) {
      await fetch(`/api/novels/${novelId}/chapters/reorder`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: flatVol.chapters.map((c) => c.id) }),
      });
    }

    // 如果跨卷，也更新源卷的顺序
    if (isCrossVolume) {
      const sourceVol = updatedVolumes.find((v) => v.id === dragging.volumeId);
      if (sourceVol) {
        await fetch(`/api/novels/${novelId}/chapters/reorder`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderedIds: sourceVol.chapters.map((c) => c.id) }),
        });
      }
    }

    setDragging(null);
    setDropTarget(null);
  };

  const handleDragEnd = () => {
    setDragging(null);
    setDropTarget(null);
  };

  // 卷拖拽
  const handleVolDrop = async (targetVolId: number) => {
    if (!dragging || dragging.chapterId) return; // 只处理卷拖拽
    const ordered = volumes.map((v) => v.id);
    const dragIdx = ordered.indexOf(dragging.volumeId);
    const targetIdx = ordered.indexOf(targetVolId);
    if (dragIdx === -1 || targetIdx === -1 || dragIdx === targetIdx) return;
    ordered.splice(dragIdx, 1);
    ordered.splice(targetIdx, 0, dragging.volumeId);

    const updated = ordered.map((id) => volumes.find((v) => v.id === id)!).filter(Boolean);
    setVolumes(updated);
    await fetch(`/api/novels/${novelId}/volumes/reorder`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: ordered }),
    });
    setDragging(null);
    setVolDragTarget(null);
  };

  if (loading) {
    return (
      <div className="p-4 space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-5 rounded animate-pulse" style={{ backgroundColor: "var(--color-border)" }} />
        ))}
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: "var(--color-border)" }}>
        <span className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>结构</span>
        <Link href={`/novels/${novelId}/volumes/new`} className="p-1 rounded hover:bg-[var(--color-border)]" title="新建卷" style={{ color: "var(--color-text-muted)" }}>
          <Plus size={14} />
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {volumes.length === 0 ? (
          <p className="text-xs p-3" style={{ color: "var(--color-text-muted)" }}>暂无卷和章节</p>
        ) : (
          volumes.map((vol) => {
            const isCollapsed = collapsed.has(vol.id);
            return (
              <div key={vol.id} className="mb-1">
                <button
                  onClick={() => toggleCollapse(vol.id)}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = "move";
                    // chapterId=0 是哨兵值，表示拖拽的是卷而非章节
                    // PostgreSQL 自增 ID 从 1 开始，不会与 0 冲突
                    // handleVolDrop 通过 `if (!dragging || dragging.chapterId) return` 区分卷拖拽和章节拖拽
                    setDragging({ chapterId: 0, volumeId: vol.id });
                  }}
                  onDragOver={(e) => { e.preventDefault(); setVolDragTarget(vol.id); }}
                  onDrop={() => handleVolDrop(vol.id)}
                  onDragEnd={handleDragEnd}
                  className="flex items-center gap-1.5 w-full px-2 py-1.5 rounded text-left text-sm font-medium transition-colors hover:bg-[var(--color-bg-secondary)]"
                  style={{
                    color: "var(--color-text-primary)",
                    opacity: dragging?.volumeId === vol.id && dragging?.chapterId === 0 ? 0.4 : 1,
                    outline: volDragTarget === vol.id ? "2px solid var(--color-accent)" : "none",
                  }}
                >
                  <GripVertical size={12} style={{ color: "var(--color-text-muted)", opacity: 0.4, cursor: "grab" }} />
                  {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                  <FolderOpen size={14} style={{ color: "var(--color-accent)" }} />
                  <span className="truncate flex-1">{vol.title}</span>
                </button>

                {!isCollapsed && (
                  <div className="ml-4 border-l" style={{ borderColor: "var(--color-border)" }}>
                    {vol.chapters.length === 0 ? (
                      <p className="text-xs px-3 py-1" style={{ color: "var(--color-text-muted)" }}>暂无章节</p>
                    ) : (
                      vol.chapters.map((ch) => {
                        const isCurrent = ch.id === currentChapterId;
                        const isDragging = dragging?.chapterId === ch.id;
                        const isTarget = dropTarget?.chapterId === ch.id;
                        const cls = "flex items-center gap-1.5 px-3 py-1.5 text-sm transition-colors rounded-r hover:bg-[var(--color-bg-secondary)] w-full text-left";
                        const sty = {
                          color: isCurrent ? "var(--color-accent)" : "var(--color-text-secondary)",
                          backgroundColor: isCurrent ? "var(--color-accent-light)" : "transparent",
                          fontWeight: isCurrent ? 500 : 400,
                          opacity: isDragging ? 0.4 : 1,
                        } as const;

                        const content = (
                          <>
                            <GripVertical size={11} style={{ color: "var(--color-text-muted)", cursor: "grab", opacity: 0.5 }} />
                            <BookOpen size={12} />
                            <span className="truncate">{ch.title}</span>
                          </>
                        );

                        const dragProps = {
                          draggable: true,
                          onDragStart: (e: React.DragEvent) => {
                            e.dataTransfer.effectAllowed = "move";
                            handleDragStart(ch, vol.id);
                          },
                          onDragOver: (e: React.DragEvent) => handleDragOver(e, ch),
                          onDragLeave: handleDragLeave,
                          onDrop: () => handleDrop(ch, vol.id),
                          onDragEnd: handleDragEnd,
                        };

                        // 拖拽目标指示线
                        const dropIndicator = isTarget && dropTarget && (
                          <div
                            className="absolute left-0 right-0 h-0.5 rounded"
                            style={{
                              backgroundColor: "var(--color-accent)",
                              top: dropTarget.position === "before" ? 0 : "auto",
                              bottom: dropTarget.position === "after" ? 0 : "auto",
                            }}
                          />
                        );

                        return (
                          <div key={ch.id} className="relative">
                            {dropIndicator}
                            {onSelectChapter ? (
                              <button
                                onClick={() => onSelectChapter(ch.id)}
                                className={cls}
                                style={sty}
                                {...dragProps}
                              >
                                {content}
                              </button>
                            ) : (
                              <Link
                                href={`/novels/${novelId}/write/${ch.id}`}
                                className={cls}
                                style={sty}
                                {...dragProps}
                              >
                                {content}
                              </Link>
                            )}
                          </div>
                        );
                      })
                    )}
                    <Link
                      href={`/novels/${novelId}/chapters/new?volumeId=${vol.id}`}
                      className="flex items-center gap-1.5 px-3 py-1 text-xs transition-colors hover:bg-[var(--color-bg-secondary)]"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      <Plus size={11} />添加章节
                    </Link>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
