"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

export default function EditCharacterPage({
  params,
}: {
  params: Promise<{ id: string; charId: string }>;
}) {
  const { id, charId } = use(params);
  const router = useRouter();

  const [name, setName] = useState("");
  const [personalityTags, setPersonalityTags] = useState("");
  const [alignment, setAlignment] = useState("");
  const [backstory, setBackstory] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/characters/${charId}`)
      .then((res) => {
        if (!res.ok) throw new Error("加载失败");
        return res.json();
      })
      .then((data) => {
        setName(data.name);
        setPersonalityTags(data.personalityTags || "");
        setAlignment(data.alignment || "");
        setBackstory(data.backstory || "");
        setLoading(false);
      })
      .catch(() => {
        setError("无法加载该角色，可能已被删除。");
        setLoading(false);
      });
  }, [charId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    await fetch(`/api/characters/${charId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        personalityTags: personalityTags.trim() || null,
        alignment: alignment.trim() || null,
        backstory: backstory.trim() || null,
      }),
    });

    router.push(`/novels/${id}/characters/${charId}`);
  }

  async function handleDelete() {
    if (!confirm("确定删除该角色？此操作不可恢复。")) return;

    await fetch(`/api/characters/${charId}`, { method: "DELETE" });
    router.push(`/novels/${id}/characters`);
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
        <BackButton href={`/novels/${id}/characters`} label="角色列表" />
        <p className="form-error">{error}</p>
      </main>
    );
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href={`/novels/${id}/characters/${charId}`} label="角色详情" />

      <h1 className="page-title mb-6">编辑角色</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">姓名 *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full form-input"
            required
          />
        </div>

        <div>
          <label className="form-label">
            性格标签
            <span className="font-normal ml-1" style={{ color: "var(--color-text-muted)" }}>
              （逗号分隔）
            </span>
          </label>
          <input
            type="text"
            value={personalityTags}
            onChange={(e) => setPersonalityTags(e.target.value)}
            className="w-full form-input"
          />
        </div>

        <div>
          <label className="form-label">
            阵营
            <span className="font-normal ml-1" style={{ color: "var(--color-text-muted)" }}>
              （如"守序善良"、"混乱中立"）
            </span>
          </label>
          <input
            type="text"
            value={alignment}
            onChange={(e) => setAlignment(e.target.value)}
            className="w-full form-input"
            placeholder="守序善良"
          />
        </div>

        <div>
          <label className="form-label">背景故事</label>
          <textarea
            value={backstory}
            onChange={(e) => setBackstory(e.target.value)}
            className="w-full form-textarea"
            rows={5}
          />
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
            删除角色
          </button>
        </div>
      </form>
    </main>
  );
}
