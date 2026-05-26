"use client";

import { useState, use } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

export default function NewTimelinePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [order, setOrder] = useState(0);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    await fetch(`/api/novels/${id}/timelines`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        description: description.trim() || null,
        order,
      }),
    });

    router.push(`/novels/${id}/timeline-events`);
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href={`/novels/${id}/timeline-events`} label="时间线" />

      <h1 className="page-title mb-6">创建年号</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">年号名称 *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full form-input"
            placeholder="如：创世纪元、黑暗时代"
            required
            autoFocus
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
            placeholder="年号的简要说明..."
          />
        </div>

        <button
          type="submit"
          disabled={saving || !name.trim()}
          className="form-btn-primary"
        >
          {saving ? "创建中..." : "创建年号"}
        </button>
      </form>
    </main>
  );
}
