"use client";

import { useState, useEffect, use, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import BackButton from "@/components/BackButton";

function NewTimelineEventForm({ novelId }: { novelId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTimelineId = parseInt(searchParams.get("timelineId") || "") || null;
  const initialYear = new Date().getFullYear();

  const [title, setTitle] = useState("");
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState<number | null>(null);
  const [order, setOrder] = useState(0);
  const [description, setDescription] = useState("");
  const [timelineId, setTimelineId] = useState<number | null>(initialTimelineId);
  const [timelines, setTimelines] = useState<Array<{ id: number; name: string }>>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/novels/${novelId}/timelines`)
      .then((res) => res.json())
      .then((data) => {
        setTimelines(data);
        // 如果没有预选的年号，自动选第一个
        if (!initialTimelineId && data.length > 0) {
          setTimelineId(data[0].id);
        }
      })
      .catch(() => {});
  }, [novelId, initialTimelineId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || timelineId == null) return;

    setSaving(true);
    await fetch(`/api/novels/${novelId}/timeline-events`, {
      method: "POST",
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

    const backFilter = initialTimelineId ? `?timelineId=${initialTimelineId}` : "";
    router.push(`/novels/${novelId}/timeline-events${backFilter}`);
  }

  const backUrl = `/novels/${novelId}/timeline-events${initialTimelineId ? `?timelineId=${initialTimelineId}` : ""}`;

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href={backUrl} label="时间线" />

      <h1 className="page-title mb-6">添加时间线事件</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">所属年号 *</label>
          <select
            value={timelineId ?? ""}
            onChange={(e) => setTimelineId(e.target.value ? parseInt(e.target.value) : null)}
            className="w-full form-select"
            required
            autoFocus
          >
            <option value="" disabled>
              {timelines.length === 0 ? "请先创建年号..." : "请选择年号"}
            </option>
            {timelines.map((tl) => (
              <option key={tl.id} value={tl.id}>
                {tl.name}
              </option>
            ))}
          </select>
          {timelines.length === 0 && (
            <p className="form-hint">
              还没有年号？先
              <Link
                href={`/novels/${novelId}/timeline-events/timelines/new`}
                className="underline"
                style={{ color: "var(--color-accent)" }}
              >
                创建一个
              </Link>
            </p>
          )}
        </div>

        <div>
          <label className="form-label">事件标题 *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full form-input"
            placeholder="如：主角离开故乡"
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
              placeholder="如：2024"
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
            placeholder="事件的详细描述..."
          />
        </div>

        <button
          type="submit"
          disabled={saving || !title.trim() || timelineId == null}
          className="form-btn-primary"
        >
          {saving ? "创建中..." : "创建事件"}
        </button>
      </form>
    </main>
  );
}

export default function NewTimelineEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <Suspense fallback={<div className="max-w-xl mx-auto p-6">加载中...</div>}>
      <NewTimelineEventForm novelId={id} />
    </Suspense>
  );
}
