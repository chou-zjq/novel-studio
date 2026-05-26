"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";
import { Upload } from "lucide-react";

export default function ImportPage() {
  const router = useRouter();
  const [jsonText, setJsonText] = useState("");
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setJsonText(text);
  }

  async function handleImport(e: React.FormEvent) {
    e.preventDefault();
    if (!jsonText.trim()) return;

    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      setError("JSON 格式无效，请检查后重试。");
      return;
    }

    setImporting(true);
    setError("");

    const res = await fetch("/api/novels/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "导入失败");
      setImporting(false);
      return;
    }

    const result = await res.json();
    router.push(`/novels/${result.id}`);
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <BackButton href="/novels" label="小说列表" />

      <h1 className="page-title mb-6">导入小说</h1>

      <form onSubmit={handleImport} className="space-y-4">
        <div>
          <label className="form-label">选择 JSON 文件</label>
          <label
            className="flex flex-col items-center gap-2 p-6 border-2 border-dashed rounded-lg cursor-pointer transition-colors hover:border-[var(--color-accent)]"
            style={{ borderColor: "var(--color-border)" }}
          >
            <Upload size={24} style={{ color: "var(--color-text-muted)" }} />
            <span className="text-sm" style={{ color: "var(--color-text-muted)" }}>
              点击选择 .json 文件
            </span>
            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        <div>
          <label className="form-label">
            或直接粘贴 JSON
            <span className="font-normal ml-1" style={{ color: "var(--color-text-muted)" }}>
              （从导出文件复制）
            </span>
          </label>
          <textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            className="w-full form-textarea"
            rows={12}
            placeholder='粘贴导出的 JSON 数据...'
          />
        </div>

        {error && <p className="form-error">{error}</p>}

        <button
          type="submit"
          disabled={importing || !jsonText.trim()}
          className="form-btn-primary"
        >
          {importing ? "导入中..." : "导入小说"}
        </button>
      </form>
    </main>
  );
}
