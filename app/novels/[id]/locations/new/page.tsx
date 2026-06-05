"use client";

import { useState, use } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

const TYPE_OPTIONS = ["城市", "建筑", "自然", "领域", "其他"];

export default function NewLocationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    await fetch(`/api/novels/${id}/locations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), description: description.trim() || null, type: type || null }),
    });
    router.push(`/novels/${id}/locations`);
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href={`/novels/${id}/locations`} label="地点" />
      <h1 className="page-title mb-6">添加地点</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">地点名称 *</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full form-input" placeholder="如：圣辉城、迷雾森林" required autoFocus />
        </div>
        <div>
          <label className="form-label">类型</label>
          <select value={type} onChange={(e) => setType(e.target.value)} className="w-full form-select">
            <option value="">请选择...</option>
            {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label">描述</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full form-textarea" rows={4} placeholder="这个地点的特征、环境..." />
        </div>
        <button type="submit" disabled={saving || !name.trim()} className="form-btn-primary">
          {saving ? "创建中..." : "创建地点"}
        </button>
      </form>
    </main>
  );
}
