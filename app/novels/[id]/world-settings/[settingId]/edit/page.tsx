"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

export default function EditWorldSettingPage({
  params,
}: {
  params: Promise<{ id: string; settingId: string }>;
}) {
  const { id, settingId } = use(params);
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [parentId, setParentId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [allSettings, setAllSettings] = useState<
    { id: number; name: string }[]
  >([]);

  useEffect(() => {
    Promise.all([
      fetch(`/api/world-settings/${settingId}`).then((res) => {
        if (!res.ok) throw new Error("加载失败");
        return res.json();
      }),
      fetch(`/api/novels/${id}/world-settings`).then((res) => res.json()),
    ])
      .then(([data, settings]) => {
        setName(data.name);
        setDescription(data.description || "");
        setParentId(data.parentId ? String(data.parentId) : "");
        if (Array.isArray(settings)) setAllSettings(settings);
        setLoading(false);
      })
      .catch(() => {
        setError("无法加载该设定，可能已被删除。");
        setLoading(false);
      });
  }, [id, settingId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    await fetch(`/api/world-settings/${settingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        description: description.trim() || null,
        parentId: parentId ? parseInt(parentId) : null,
      }),
    });

    router.push(`/novels/${id}/world-settings/${settingId}`);
  }

  async function handleDelete() {
    if (!confirm("确定删除该设定？子设定将变为根级设定。")) return;

    await fetch(`/api/world-settings/${settingId}`, { method: "DELETE" });
    router.push(`/novels/${id}/world-settings`);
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
        <BackButton href={`/novels/${id}/world-settings`} label="世界观设定" />
        <p className="form-error">{error}</p>
      </main>
    );
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href={`/novels/${id}/world-settings/${settingId}`} label="设定详情" />

      <h1 className="page-title mb-6">编辑世界观设定</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">名称 *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full form-input"
            required
          />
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

        <div>
          <label className="form-label">父级设定</label>
          <select
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="w-full form-select"
          >
            <option value="">无（根级设定）</option>
            {allSettings
              .filter((s) => s.id !== parseInt(settingId))
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
          </select>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving || !name.trim()}
            className="form-btn-primary"
          >
            {saving ? "保存中..." : "保存修改"}
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="form-btn-danger"
          >
            删除设定
          </button>
        </div>
      </form>
    </main>
  );
}
