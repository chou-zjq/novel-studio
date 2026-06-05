"use client";

import { useState, useEffect } from "react";
import { use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import BackButton from "@/components/BackButton";

interface VolumeOption {
  id: number;
  title: string;
}

export default function NewChapterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedVolumeId = searchParams.get("volumeId");

  const [title, setTitle] = useState("");
  const [order, setOrder] = useState(1);
  const [content, setContent] = useState("");
  const [volumeId, setVolumeId] = useState<number | "">(
    preselectedVolumeId ? parseInt(preselectedVolumeId) : ""
  );
  const [volumes, setVolumes] = useState<VolumeOption[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/novels/${id}/volumes`)
      .then((r) => r.json())
      .then((data: VolumeOption[]) => {
        setVolumes(data);
        // 如果只有一个卷且没有预选，自动选中
        if (data.length === 1 && !preselectedVolumeId) {
          setVolumeId(data[0].id);
        }
      });
  }, [id, preselectedVolumeId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || volumeId === "") return;

    setSaving(true);
    await fetch(`/api/novels/${id}/chapters`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        order,
        content: content.trim() || null,
        volumeId,
      }),
    });

    router.push(`/novels/${id}/chapters`);
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href={`/novels/${id}/chapters`} label="剧情大纲" />

      <h1 className="page-title mb-6">添加章节</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">所属卷 *</label>
          <select
            value={volumeId}
            onChange={(e) =>
              setVolumeId(e.target.value ? parseInt(e.target.value) : "")
            }
            className="w-full form-select"
            required
          >
            <option value="">请选择卷...</option>
            {volumes.map((v) => (
              <option key={v.id} value={v.id}>
                {v.title}
              </option>
            ))}
          </select>
          {volumes.length === 0 && (
            <p className="form-hint">
              还没有卷，
              <a
                href={`/novels/${id}/volumes/new`}
                className="form-link"
              >
                先创建一个
              </a>
            </p>
          )}
        </div>

        <div>
          <label className="form-label">章节标题 *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full form-input"
            placeholder="如：第一章 — 命运的相遇"
            required
            autoFocus
          />
        </div>

        <div>
          <label className="form-label">序号</label>
          <input
            type="number"
            value={order}
            onChange={(e) => setOrder(parseInt(e.target.value) || 0)}
            className="w-24 form-input"
            min={0}
          />
          <p className="form-hint">
            数字越小越靠前，相同序号按创建时间排序
          </p>
        </div>

        <div>
          <label className="form-label">大纲内容</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full form-textarea"
            rows={5}
            placeholder="这一章的情节概要..."
          />
        </div>

        <button
          type="submit"
          disabled={saving || !title.trim() || volumeId === ""}
          className="form-btn-primary"
        >
          {saving ? "创建中..." : "创建章节"}
        </button>
      </form>
    </main>
  );
}
