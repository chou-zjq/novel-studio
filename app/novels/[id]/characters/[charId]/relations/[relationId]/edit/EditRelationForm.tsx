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

interface Props {
  relationId: number;
  novelId: number;
  characterAId: number;
  characterAName: string;
  characterBId: number;
  characterBName: string;
  currentType: string;
  currentDescription: string | null;
}

export default function EditRelationForm({
  relationId,
  novelId,
  characterAId,
  characterAName,
  characterBId,
  characterBName,
  currentType,
  currentDescription,
}: Props) {
  const router = useRouter();
  const isPreset = RELATION_TYPES.includes(currentType);
  const [relationType, setRelationType] = useState(isPreset ? currentType : "自定义");
  const [customType, setCustomType] = useState(isPreset ? "" : currentType);
  const [description, setDescription] = useState(currentDescription || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isCustom = relationType === "自定义";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isCustom && !customType.trim()) return;

    setSaving(true);
    setError("");

    const finalType = isCustom ? customType.trim() : relationType;

    const res = await fetch(`/api/character-relations/${relationId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        relationType: finalType,
        description: description.trim() || null,
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "更新失败");
      setSaving(false);
      return;
    }

    router.push(`/novels/${novelId}/characters/${characterAId}`);
  }

  return (
    <div className="max-w-xl mx-auto p-6">
      <BackButton href={`/novels/${novelId}/characters/${characterAId}`} label={characterAName} />

      <h1 className="page-title mb-6">编辑角色关系</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 两个角色只读展示 */}
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={characterAName}
            disabled
            className="flex-1 border rounded px-3 py-2 text-sm"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-bg-secondary)",
              color: "var(--color-text-muted)",
            }}
          />
          <span style={{ color: "var(--color-text-muted)" }} className="text-xs">
            &harr;
          </span>
          <input
            type="text"
            value={characterBName}
            disabled
            className="flex-1 border rounded px-3 py-2 text-sm"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-bg-secondary)",
              color: "var(--color-text-muted)",
            }}
          />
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
            placeholder="例如「曾是同门师兄弟，后因理念不合决裂」"
          />
        </div>

        {error && (
          <p className="text-sm" style={{ color: "var(--color-danger)" }}>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="form-btn-primary"
        >
          {saving ? "保存中..." : "保存修改"}
        </button>
      </form>
    </div>
  );
}
