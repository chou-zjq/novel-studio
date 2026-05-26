"use client";

import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";

export default function NovelError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex items-center justify-center min-h-[60vh] p-6">
      <div className="text-center max-w-md">
        <AlertCircle
          size={40}
          className="mx-auto mb-3"
          style={{ color: "var(--color-danger)" }}
        />
        <h2 className="text-lg font-bold mb-2">页面加载失败</h2>
        <p
          className="text-sm mb-6"
          style={{ color: "var(--color-text-secondary)" }}
        >
          {error.message || "发生了错误，请重试。"}
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={reset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-colors"
            style={{
              backgroundColor: "var(--color-accent)",
              color: "#ffffff",
            }}
          >
            <RotateCcw size={14} />
            重试
          </button>
          <Link
            href="/novels"
            className="text-sm hover:underline"
            style={{ color: "var(--color-accent)" }}
          >
            返回列表
          </Link>
        </div>
      </div>
    </div>
  );
}
