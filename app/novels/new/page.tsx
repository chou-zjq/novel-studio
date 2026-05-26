"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

export default function NewNovelPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setSaving(true);
    await fetch("/api/novels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title.trim(), description: description.trim() || null }),
    });

    router.push("/novels");
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href="/novels" label="小说列表" />

      <h1 className="page-title mb-6">新建小说</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">标题 *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full form-input"
            placeholder="输入小说标题"
            required
            autoFocus
          />
        </div>

        <div>
          <label className="form-label">简介</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full form-textarea"
            rows={4}
            placeholder="简单介绍一下这部小说（可选）"
          />
        </div>

        <button
          type="submit"
          disabled={saving || !title.trim()}
          className="form-btn-primary"
        >
          {saving ? "创建中..." : "创建小说"}
        </button>
      </form>
    </main>
  );
}
