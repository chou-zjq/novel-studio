"use client";

import { useState, useEffect } from "react";
import { use } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

export default function EditVolumePage({
  params,
}: {
  params: Promise<{ id: string; volId: string }>;
}) {
  const { id, volId } = use(params);
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [order, setOrder] = useState(0);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/volumes/${volId}`)
      .then((r) => r.json())
      .then((data) => {
        setTitle(data.title);
        setOrder(data.order);
        setLoading(false);
      });
  }, [volId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setSaving(true);
    await fetch(`/api/volumes/${volId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title.trim(), order }),
    });

    router.push(`/novels/${id}/chapters`);
  }

  async function handleDelete() {
    if (!confirm("删除卷将同时删除其下所有章节，此操作不可撤销。确定继续？")) return;

    await fetch(`/api/volumes/${volId}`, { method: "DELETE" });
    router.push(`/novels/${id}/chapters`);
  }

  if (loading) {
    return (
      <main className="max-w-xl mx-auto p-6">
        <p style={{ color: "var(--color-text-muted)" }}>加载中...</p>
      </main>
    );
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href={`/novels/${id}/chapters`} label="剧情大纲" />

      <h1 className="page-title mb-6">编辑卷</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">卷标题 *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full form-input"
            required
          />
        </div>

        <div>
          <label className="form-label">排序</label>
          <input
            type="number"
            value={order}
            onChange={(e) => setOrder(parseInt(e.target.value) || 0)}
            className="w-24 form-input"
            min={0}
          />
          <p className="form-hint">数字越小越靠前</p>
        </div>

        <div className="flex items-center gap-3">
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
            删除此卷
          </button>
        </div>
      </form>
    </main>
  );
}
