"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

const TYPE_OPTIONS = ["城市", "建筑", "自然", "领域", "其他"];

export default function EditLocationPage({ params }: { params: Promise<{ id: string; locId: string }> }) {
  const { id, locId } = use(params);
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/locations/${locId}`)
      .then((r) => { if (!r.ok) throw new Error(""); return r.json(); })
      .then((data) => { setName(data.name); setDescription(data.description || ""); setType(data.type || ""); setLoading(false); })
      .catch(() => setLoading(false));
  }, [locId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    await fetch(`/api/locations/${locId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), description: description.trim() || null, type: type || null }),
    });
    router.push(`/novels/${id}/locations/${locId}`);
  }

  async function handleDelete() {
    if (!confirm("确定删除该地点？")) return;
    await fetch(`/api/locations/${locId}`, { method: "DELETE" });
    router.push(`/novels/${id}/locations`);
  }

  if (loading) return <main className="max-w-xl mx-auto p-6"><p style={{ color: "var(--color-text-muted)" }}>加载中...</p></main>;

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href={`/novels/${id}/locations/${locId}`} label="地点详情" />
      <h1 className="page-title mb-6">编辑地点</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">地点名称 *</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full form-input" required />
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
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full form-textarea" rows={4} />
        </div>
        <div className="flex gap-3">
          <button type="submit" disabled={saving || !name.trim()} className="form-btn-primary">{saving ? "保存中..." : "保存修改"}</button>
          <button type="button" onClick={handleDelete} className="form-btn-danger">删除地点</button>
        </div>
      </form>
    </main>
  );
}
