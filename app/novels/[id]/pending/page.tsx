"use client";

import { useState, useEffect, use } from "react";
import PendingCard from "@/components/PendingCard";
import { Loader2, Filter, Sparkles } from "lucide-react";

const TYPE_FILTERS = [
  { key: "", label: "全部" },
  { key: "CHARACTER", label: "角色" },
  { key: "RELATION", label: "关系" },
  { key: "LOCATION", label: "地点" },
  { key: "ORGANIZATION", label: "组织" },
  { key: "EVENT", label: "事件" },
  { key: "CONFLICT", label: "冲突" },
];

export default function PendingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const novelId = parseInt(id);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const fetchItems = () => {
    const url = filter
      ? `/api/novels/${novelId}/pending?type=${filter}`
      : `/api/novels/${novelId}/pending`;
    fetch(url)
      .then((r) => r.json())
      .then((data) => setItems(data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchItems(); }, [filter, novelId]);

  const handleAction = async (id: number, action: string) => {
    setActionLoading(id);
    await fetch(`/api/pending/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    setItems((prev) => prev.filter((item) => item.id !== id));
    setActionLoading(null);
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Sparkles size={24} style={{ color: "var(--color-accent)" }} />
            待确认区
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-text-muted)" }}>
            AI 分析结果需要你确认后才会写入设定库
          </p>
        </div>
      </div>

      {/* 筛选栏 */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto">
        <Filter size={14} style={{ color: "var(--color-text-muted)" }} />
        {TYPE_FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className="text-xs px-3 py-1 rounded-full whitespace-nowrap transition-colors"
            style={{
              backgroundColor: filter === f.key ? "var(--color-accent)" : "var(--color-bg-secondary)",
              color: filter === f.key ? "#fff" : "var(--color-text-secondary)",
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* 列表 */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 size={24} className="animate-spin" style={{ color: "var(--color-text-muted)" }} />
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-12">
          <Sparkles size={48} style={{ color: "var(--color-text-muted)", opacity: 0.5 }} />
          <p className="mt-4" style={{ color: "var(--color-text-muted)" }}>
            {filter ? "该类型没有待确认项" : "没有待确认项。写作后 AI 会自动分析并在这里展示建议。"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <PendingCard
              key={item.id}
              item={item}
              loading={actionLoading === item.id}
              onConfirm={() => handleAction(item.id, "CONFIRMED")}
              onReject={() => handleAction(item.id, "REJECTED")}
            />
          ))}
        </div>
      )}
    </div>
  );
}
