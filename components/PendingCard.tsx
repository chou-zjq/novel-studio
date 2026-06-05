"use client";

import { Check, X, GitMerge, ExternalLink } from "lucide-react";

interface PendingItem {
  id: number;
  novelId: number;
  chapterId: number | null;
  type: string;
  data: string;
  status: string;
  chapter?: { title: string } | null;
}

const typeLabels: Record<string, string> = {
  CHARACTER: "新角色",
  RELATION: "新关系",
  CHARACTER_FEATURE: "角色特征",
  LOCATION: "新地点",
  ORGANIZATION: "新组织",
  EVENT: "新事件",
  WORLD_SETTING: "世界观引用",
  CONFLICT: "设定冲突",
};

const typeColors: Record<string, string> = {
  CHARACTER: "#3b82f6",
  RELATION: "#ec4899",
  CHARACTER_FEATURE: "#8b5cf6",
  LOCATION: "#10b981",
  ORGANIZATION: "#f59e0b",
  EVENT: "#06b6d4",
  WORLD_SETTING: "#6366f1",
  CONFLICT: "#ef4444",
};

export default function PendingCard({
  item,
  onConfirm,
  onReject,
  loading,
}: {
  item: PendingItem;
  onConfirm: () => void;
  onReject: () => void;
  loading: boolean;
}) {
  let data: any;
  try {
    data = JSON.parse(item.data);
  } catch {
    data = { _parseError: true, _raw: item.data };
  }
  const color = typeColors[item.type] || "#6b7280";

  return (
    <div
      className="border rounded-lg p-4 transition-colors"
      style={{ borderColor: "var(--color-border)" }}
    >
      {/* 类型标签 */}
      <div className="flex items-center gap-2 mb-3">
        <span
          className="text-xs px-2 py-0.5 rounded-full font-medium"
          style={{ backgroundColor: `${color}20`, color }}
        >
          {typeLabels[item.type] || item.type}
        </span>
        {item.chapter && (
          <span
            className="text-xs"
            style={{ color: "var(--color-text-muted)" }}
          >
            来源：{item.chapter.title}
          </span>
        )}
      </div>

      {/* 内容 */}
      <div className="space-y-1.5 mb-3">
        {renderItemContent(item.type, data)}
      </div>

      {/* 操作按钮 */}
      <div className="flex items-center gap-2">
        <button
          onClick={onConfirm}
          disabled={loading}
          className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md transition-colors"
          style={{
            backgroundColor: "var(--color-accent)",
            color: "#fff",
            opacity: loading ? 0.5 : 1,
          }}
        >
          <Check size={12} />确认
        </button>
        <button
          onClick={onReject}
          disabled={loading}
          className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md transition-colors"
          style={{
            backgroundColor: "transparent",
            color: "var(--color-text-muted)",
            border: "1px solid var(--color-border)",
            opacity: loading ? 0.5 : 1,
          }}
        >
          <X size={12} />忽略
        </button>
      </div>
    </div>
  );
}

function renderItemContent(type: string, data: any) {
  switch (type) {
    case "CHARACTER":
      return (
        <>
          <div className="font-medium text-sm">{data.name}</div>
          {data.features?.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {data.features.map((f: string, i: number) => (
                <span key={i} className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: "var(--color-bg-secondary)", color: "var(--color-text-secondary)" }}>
                  {f}
                </span>
              ))}
            </div>
          )}
          <div className="text-xs italic" style={{ color: "var(--color-text-muted)" }}>
            「{data.evidence}」
          </div>
        </>
      );
    case "RELATION":
      return (
        <>
          <div className="text-sm">
            <span className="font-medium">{data.from}</span>
            <span style={{ color: "var(--color-accent)" }}> → {data.type} → </span>
            <span className="font-medium">{data.to}</span>
          </div>
          <div className="text-xs italic" style={{ color: "var(--color-text-muted)" }}>
            「{data.evidence}」
          </div>
        </>
      );
    case "LOCATION":
    case "ORGANIZATION":
      return (
        <>
          <div className="font-medium text-sm">{data.name}</div>
          {data.type && <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>类型：{data.type}</span>}
          <div className="text-xs italic" style={{ color: "var(--color-text-muted)" }}>
            「{data.evidence}」
          </div>
        </>
      );
    case "WORLD_SETTING_REF":
      return (
        <>
          <div className="font-medium text-sm">{data.name}</div>
          <div className="text-xs italic" style={{ color: "var(--color-text-muted)" }}>
            「{data.evidence}」
          </div>
        </>
      );
    case "CONFLICT":
      return (
        <div className="text-sm" style={{ color: "var(--color-danger)" }}>
          <span className="text-xs px-1.5 py-0.5 rounded mr-1" style={{ backgroundColor: "#ef444420" }}>
            {data.type}
          </span>
          {data.description}
          <div className="text-xs italic mt-1" style={{ color: "var(--color-text-muted)" }}>
            新章节：「{data.evidence}」
          </div>
          {data.existing && (
            <div className="text-xs italic mt-0.5" style={{ color: "var(--color-text-muted)" }}>
              已有设定：「{data.existing}」
            </div>
          )}
        </div>
      );
    default:
      return <pre className="text-xs overflow-auto">{JSON.stringify(data, null, 2)}</pre>;
  }
}
