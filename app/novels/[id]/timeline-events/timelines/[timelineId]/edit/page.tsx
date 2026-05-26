"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

export default function EditTimelinePage({
  params,
}: {
  params: Promise<{ id: string; timelineId: string }>;
}) {
  const { id, timelineId } = use(params);
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [order, setOrder] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/timelines/${timelineId}`)
      .then((res) => {
        if (!res.ok) throw new Error("加载失败");
        return res.json();
      })
      .then((data) => {
        setName(data.name);
        setDescription(data.description || "");
        setOrder(data.order ?? 0);
        setLoading(false);
      })
      .catch(() => {
        setError("无法加载该年号，可能已被删除。");
        setLoading(false);
      });
  }, [timelineId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    await fetch(`/api/timelines/${timelineId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        description: description.trim() || null,
        order,
      }),
    });

    router.push(`/novels/${id}/timeline-events`);
  }

  async function handleDelete() {
    if (!confirm("确定删除该年号？其所有事件也将被删除。")) return;

    await fetch(`/api/timelines/${timelineId}`, { method: "DELETE" });
    router.push(`/novels/${id}/timeline-events`);
  }

  if (loading) {
    return (
      <div className="max-w-xl mx-auto p-6">
        <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
          加载中...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto p-6">
        <BackButton href={`/novels/${id}/timeline-events`} label="时间线" />
        <p className="form-error">{error}</p>
      </div>
    );
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href={`/novels/${id}/timeline-events`} label="时间线" />

      <h1 className="page-title mb-6">编辑年号</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">年号名称 *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full form-input"
            required
          />
        </div>

        <div>
          <label className="form-label">排序序号</label>
          <input
            type="number"
            value={order}
            onChange={(e) => setOrder(parseInt(e.target.value) || 0)}
            className="w-24 form-input"
            min={0}
          />
          <p className="form-hint">
            数字越小越靠前，决定年号在时间线上的排列顺序
          </p>
        </div>

        <div>
          <label className="form-label">描述</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full form-textarea"
            rows={3}
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving || !name.trim()}
            className="form-btn-primary"
          >
            {saving ? "保存中..." : "保存"}
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="form-btn-danger"
          >
            删除年号
          </button>
        </div>
      </form>
    </main>
  );
}
