"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

function getQueryParam(key: string): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(key);
}

export default function NewWorldSettingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: novelId } = use(params);
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [parentId, setParentId] = useState(getQueryParam("parentId") || "");
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    fetch(`/api/novels/${novelId}/world-settings`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setSettings(data);
      })
      .catch(() => {});
  }, [novelId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    await fetch(`/api/novels/${novelId}/world-settings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        description: description.trim() || null,
        parentId: parentId ? parseInt(parentId) : null,
      }),
    });

    router.push(`/novels/${novelId}/world-settings`);
  }

  return (
    <div className="max-w-xl mx-auto p-6">
      <BackButton href={`/novels/${novelId}/world-settings`} label="世界观设定" />

      <h1 className="page-title mb-6">添加世界观设定</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">名称 *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full form-input"
            placeholder="如：艾泽拉斯大陆、暗影议会"
            required
            autoFocus
          />
        </div>

        <div>
          <label className="form-label">描述</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full form-textarea"
            rows={3}
            placeholder="描述这个世界观设定..."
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
            {settings.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <p className="form-hint">
            选择父级可构建树形结构（如：大陆 → 王国 → 城市）
          </p>
        </div>

        <button
          type="submit"
          disabled={saving || !name.trim()}
          className="form-btn-primary"
        >
          {saving ? "创建中..." : "创建设定"}
        </button>
      </form>
    </div>
  );
}
