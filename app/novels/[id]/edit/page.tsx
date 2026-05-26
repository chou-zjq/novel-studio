"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

export default function EditNovelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/novels/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("加载失败");
        return res.json();
      })
      .then((data) => {
        setTitle(data.title);
        setDescription(data.description || "");
        setLoading(false);
      })
      .catch(() => {
        setError("无法加载该小说，可能已被删除。");
        setLoading(false);
      });
  }, [id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setSaving(true);
    await fetch(`/api/novels/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim() || null,
      }),
    });

    router.push("/novels");
  }

  async function handleDelete() {
    if (!confirm("确定删除这部小说？此操作不可恢复。")) return;

    await fetch(`/api/novels/${id}`, { method: "DELETE" });
    router.push("/novels");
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
        <BackButton href="/novels" label="小说列表" />
        <p className="form-error">{error}</p>
      </main>
    );
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href="/novels" label="小说列表" />

      <h1 className="page-title mb-6">编辑小说</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">标题 *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full form-input"
            required
          />
        </div>

        <div>
          <label className="form-label">简介</label>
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
            删除小说
          </button>
        </div>
      </form>
    </main>
  );
}
