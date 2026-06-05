"use client";

import { useState } from "react";
import { use } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

export default function NewVolumePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setSaving(true);
    await fetch(`/api/novels/${id}/volumes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title.trim() }),
    });

    router.push(`/novels/${id}/chapters`);
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href={`/novels/${id}/chapters`} label="剧情大纲" />

      <h1 className="page-title mb-6">创建新卷</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">卷标题 *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full form-input"
            placeholder="如：第一卷、黑暗时代篇"
            required
            autoFocus
          />
          <p className="form-hint">
            卷是章节的容器，如"第一卷""幕间""番外篇"等
          </p>
        </div>

        <button
          type="submit"
          disabled={saving || !title.trim()}
          className="form-btn-primary"
        >
          {saving ? "创建中..." : "创建卷"}
        </button>
      </form>
    </main>
  );
}
