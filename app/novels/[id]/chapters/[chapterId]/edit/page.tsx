"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

interface VolumeOption {
  id: number;
  title: string;
}

export default function EditChapterPage({
  params,
}: {
  params: Promise<{ id: string; chapterId: string }>;
}) {
  const { id, chapterId } = use(params);
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [order, setOrder] = useState(0);
  const [content, setContent] = useState("");
  const [volumeId, setVolumeId] = useState<number | "">("");
  const [targetWordCount, setTargetWordCount] = useState("");
  const [volumes, setVolumes] = useState<VolumeOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // 并行加载章节数据和卷列表
    Promise.all([
      fetch(`/api/chapters/${chapterId}`).then((r) => {
        if (!r.ok) throw new Error("加载失败");
        return r.json();
      }),
      fetch(`/api/novels/${id}/volumes`).then((r) => r.json()),
    ])
      .then(([chapter, volumeList]) => {
        setTitle(chapter.title);
        setOrder(chapter.order);
        setContent(chapter.content || "");
        setVolumeId(chapter.volumeId ?? "");
        setTargetWordCount(chapter.targetWordCount?.toString() ?? "");
        setVolumes(volumeList);
        setLoading(false);
      })
      .catch(() => {
        setError("无法加载该章节，可能已被删除。");
        setLoading(false);
      });
  }, [chapterId, id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || volumeId === "") return;

    setSaving(true);
    await fetch(`/api/chapters/${chapterId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        order,
        content: content.trim() || null,
        volumeId,
        targetWordCount: targetWordCount ? parseInt(targetWordCount) : null,
      }),
    });

    router.push(`/novels/${id}/chapters/${chapterId}`);
  }

  async function handleDelete() {
    if (!confirm("确定删除该章节？")) return;

    await fetch(`/api/chapters/${chapterId}`, { method: "DELETE" });
    router.push(`/novels/${id}/chapters`);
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
        <BackButton href={`/novels/${id}/chapters`} label="剧情大纲" />
        <p className="form-error">{error}</p>
      </main>
    );
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href={`/novels/${id}/chapters/${chapterId}`} label="章节详情" />

      <h1 className="page-title mb-6">编辑章节</h1>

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
        </div>

        <div>
          <label className="form-label">章节标题 *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full form-input"
            required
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
        </div>

        <div>
          <label className="form-label">大纲内容</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full form-textarea"
            rows={5}
          />
        </div>

        <div>
          <label className="form-label">目标字数</label>
          <input
            type="number"
            value={targetWordCount}
            onChange={(e) => setTargetWordCount(e.target.value)}
            className="w-32 form-input"
            placeholder="如 3000"
            min={0}
          />
          <p className="form-hint">设置后在写作时显示进度条</p>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving || !title.trim() || volumeId === ""}
            className="form-btn-primary"
          >
            {saving ? "保存中..." : "保存修改"}
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="form-btn-danger"
          >
            删除章节
          </button>
        </div>
      </form>
    </main>
  );
}
