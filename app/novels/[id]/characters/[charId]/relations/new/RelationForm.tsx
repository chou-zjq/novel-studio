"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

const RELATION_TYPES = [
  "盟友",
  "仇敌",
  "恋人",
  "师徒",
  "亲子",
  "兄弟姐妹",
  "朋友",
  "上下级",
  "其他",
];

interface CharacterOption {
  id: number;
  name: string;
}

export default function RelationForm({
  novelId,
  characterAId,
  characterAName,
  characters,
}: {
  novelId: number;
  characterAId: number;
  characterAName: string;
  characters: CharacterOption[];
}) {
  const router = useRouter();
  const [characterBId, setCharacterBId] = useState("");
  const [relationType, setRelationType] = useState("盟友");
  const [customType, setCustomType] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isCustom = relationType === "自定义";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!characterBId) return;
    if (isCustom && !customType.trim()) return;

    setSaving(true);
    setError("");

    const finalType = isCustom ? customType.trim() : relationType;

    const res = await fetch(
      `/api/novels/${novelId}/character-relations`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          characterAId,
          characterBId: parseInt(characterBId),
          relationType: finalType,
          description: description.trim() || null,
        }),
      }
    );

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "创建失败");
      setSaving(false);
      return;
    }

    router.push(`/novels/${novelId}/characters/${characterAId}`);
  }

  return (
    <div className="max-w-xl mx-auto p-6">
      <BackButton href={`/novels/${novelId}/characters/${characterAId}`} label={characterAName} />

      <h1 className="page-title mb-6">添加角色关系</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 当前角色（只读） */}
        <div>
          <label className="block text-sm font-medium mb-1">角色 A</label>
          <input
            type="text"
            value={characterAName}
            disabled
            className="w-full border rounded px-3 py-2 text-sm"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-bg-secondary)",
              color: "var(--color-text-muted)",
            }}
          />
        </div>

        {/* 目标角色 */}
        <div>
          <label className="block text-sm font-medium mb-1">角色 B *</label>
          <select
            value={characterBId}
            onChange={(e) => setCharacterBId(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-surface)",
              color: "var(--color-text-primary)",
            }}
            required
            autoFocus
          >
            <option value="">选择角色...</option>
            {characters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* 关系类型 */}
        <div>
          <label className="block text-sm font-medium mb-1">关系类型</label>
          <div className="flex flex-wrap gap-2">
            {RELATION_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setRelationType(type)}
                className="text-xs px-3 py-1.5 rounded-full border transition-colors"
                style={{
                  borderColor:
                    relationType === type
                      ? "var(--color-accent)"
                      : "var(--color-border)",
                  backgroundColor:
                    relationType === type
                      ? "var(--color-accent-light)"
                      : "transparent",
                  color:
                    relationType === type
                      ? "var(--color-accent)"
                      : "var(--color-text-secondary)",
                }}
              >
                {type}
              </button>
            ))}
          </div>
          {isCustom && (
            <input
              type="text"
              value={customType}
              onChange={(e) => setCustomType(e.target.value)}
              className="w-full mt-2 form-input"
              placeholder="输入自定义关系类型，如「宿敌」"
            />
          )}
        </div>

        {/* 描述 */}
        <div>
          <label className="block text-sm font-medium mb-1">
            关系描述
            <span
              className="font-normal ml-1"
              style={{ color: "var(--color-text-muted)" }}
            >
              （可选）
            </span>
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-surface)",
              color: "var(--color-text-primary)",
            }}
            rows={3}
            placeholder={"例如「曾是同门师兄弟，后因理念不合决裂」"}
          />
        </div>

        {error && (
          <p className="text-sm" style={{ color: "var(--color-danger)" }}>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving || !characterBId}
          className="form-btn-primary"
        >
          {saving ? "创建中..." : "创建关系"}
        </button>
      </form>
    </div>
  );
}
