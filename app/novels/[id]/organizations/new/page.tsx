"use client";

import { useState, use } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

const TYPE_OPTIONS = ["势力", "王国", "公会", "家族", "其他"];

export default function NewOrganizationPage({ params }: { params: Promise<{ id: string }> }) {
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
    await fetch(`/api/novels/${id}/organizations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), description: description.trim() || null, type: type || null }),
    });
    router.push(`/novels/${id}/organizations`);
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href={`/novels/${id}/organizations`} label="组织" />
      <h1 className="page-title mb-6">添加组织</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">组织名称 *</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full form-input" placeholder="如：圣殿骑士团、暗影公会" required autoFocus />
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
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full form-textarea" rows={4} placeholder="这个组织的背景、目标..." />
        </div>
        <button type="submit" disabled={saving || !name.trim()} className="form-btn-primary">
          {saving ? "创建中..." : "创建组织"}
        </button>
      </form>
    </main>
  );
}
