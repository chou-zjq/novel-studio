"use client";

import { useState } from "react";
import { use } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

export default function NewChapterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [order, setOrder] = useState(1);
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setSaving(true);
    await fetch(`/api/novels/${id}/chapters`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        order,
        content: content.trim() || null,
      }),
    });

    router.push(`/novels/${id}/chapters`);
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href={`/novels/${id}/chapters`} label="剧情大纲" />

      <h1 className="page-title mb-6">添加章节</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">章节标题 *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full form-input"
            placeholder="如：第一章 — 命运的相遇"
            required
            autoFocus
          />
        </div>

        <div>
          <label className="form-label">序号</label>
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
          <label className="form-label">大纲内容</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full form-textarea"
            rows={5}
            placeholder="这一章的情节概要..."
          />
        </div>

        <button
          type="submit"
          disabled={saving || !title.trim()}
          className="form-btn-primary"
        >
          {saving ? "创建中..." : "创建章节"}
        </button>
      </form>
    </main>
  );
}
