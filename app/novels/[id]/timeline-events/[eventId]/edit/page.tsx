"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

export default function EditTimelineEventPage({
  params,
}: {
  params: Promise<{ id: string; eventId: string }>;
}) {
  const { id, eventId } = use(params);
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [year, setYear] = useState(0);
  const [month, setMonth] = useState<number | null>(null);
  const [order, setOrder] = useState(0);
  const [description, setDescription] = useState("");
  const [timelineId, setTimelineId] = useState<number | null>(null);
  const [timelines, setTimelines] = useState<Array<{ id: number; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // 并行加载事件数据和年号列表
    Promise.all([
      fetch(`/api/timeline-events/${eventId}`).then((res) => {
        if (!res.ok) throw new Error("加载失败");
        return res.json();
      }),
      fetch(`/api/novels/${id}/timelines`).then((res) => res.json()),
    ])
      .then(([eventData, timelineData]) => {
        setTitle(eventData.title);
        setYear(eventData.year || 0);
        setMonth(eventData.month ?? null);
        setOrder(eventData.order ?? 0);
        setDescription(eventData.description || "");
        setTimelineId(eventData.timeline?.id ?? null);
        setTimelines(timelineData);
        setLoading(false);
      })
      .catch(() => {
        setError("无法加载该事件，可能已被删除。");
        setLoading(false);
      });
  }, [eventId, id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setSaving(true);
    await fetch(`/api/timeline-events/${eventId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        year,
        month,
        order,
        description: description.trim() || null,
        timelineId,
      }),
    });

    router.push(`/novels/${id}/timeline-events/${eventId}?returnTimelineId=${timelineId ?? ""}`);
  }

  async function handleDelete() {
    if (!confirm("确定删除该事件？")) return;

    await fetch(`/api/timeline-events/${eventId}`, { method: "DELETE" });
    const backFilter = timelineId ? `?timelineId=${timelineId}` : "";
    router.push(`/novels/${id}/timeline-events${backFilter}`);
  }

  if (loading) {
    return (
      <main className="max-w-xl mx-auto p-6">
        <p style={{ color: "var(--color-text-muted)" }}>加载中...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="max-w-xl mx-auto p-6">
        <BackButton href={`/novels/${id}/timeline-events`} label="时间线" />
        <p className="form-error">{error}</p>
      </main>
    );
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href={`/novels/${id}/timeline-events/${eventId}`} label="事件详情" />

      <h1 className="page-title mb-6">编辑时间线事件</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">所属年号 *</label>
          <select
            value={timelineId ?? ""}
            onChange={(e) => setTimelineId(e.target.value ? parseInt(e.target.value) : null)}
            className="w-full form-select"
            required
          >
            <option value="" disabled>
              请选择年号
            </option>
            {timelines.map((tl) => (
              <option key={tl.id} value={tl.id}>
                {tl.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="form-label">事件标题 *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full form-input"
            required
          />
        </div>

        <div className="flex gap-4">
          <div className="flex-1">
            <label className="form-label">年份 *</label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value) || 0)}
              className="w-full form-input"
              required
            />
          </div>

          <div className="w-32">
            <label className="form-label">月份</label>
            <select
              value={month ?? ""}
              onChange={(e) => setMonth(e.target.value ? parseInt(e.target.value) : null)}
              className="w-full form-select"
            >
              <option value="">不指定</option>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {m}月
                </option>
              ))}
            </select>
          </div>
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
            数字越小越靠前，相同序号按创建时间排序
          </p>
        </div>

        <div>
          <label className="form-label">事件描述</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full form-textarea"
            rows={4}
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving || !title.trim()}
            className="form-btn-primary"
          >
            {saving ? "保存中..." : "保存修改"}
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="form-btn-danger"
          >
            删除事件
          </button>
        </div>
      </form>
    </main>
  );
}
