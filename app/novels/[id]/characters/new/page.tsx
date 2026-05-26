"use client";

import { useState } from "react";
import { use } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

export default function NewCharacterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [name, setName] = useState("");
  const [personalityTags, setPersonalityTags] = useState("");
  const [alignment, setAlignment] = useState("");
  const [backstory, setBackstory] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    await fetch(`/api/novels/${id}/characters`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        personalityTags: personalityTags.trim() || null,
        alignment: alignment.trim() || null,
        backstory: backstory.trim() || null,
      }),
    });

    router.push(`/novels/${id}/characters`);
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href={`/novels/${id}/characters`} label="角色列表" />

      <h1 className="page-title mb-6">添加角色</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">姓名 *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full form-input"
            placeholder="角色姓名"
            required
            autoFocus
          />
        </div>

        <div>
          <label className="form-label">
            性格标签
            <span className="font-normal ml-1" style={{ color: "var(--color-text-muted)" }}>
              （逗号分隔，如"勇敢, 善良, 冲动"）
            </span>
          </label>
          <input
            type="text"
            value={personalityTags}
            onChange={(e) => setPersonalityTags(e.target.value)}
            className="w-full form-input"
            placeholder="勇敢, 善良"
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
            placeholder="角色的身世、经历、目标..."
          />
        </div>

        <button
          type="submit"
          disabled={saving || !name.trim()}
          className="form-btn-primary"
        >
          {saving ? "创建中..." : "创建角色"}
        </button>
      </form>
    </main>
  );
}
