"use client";

import Link from "next/link";
import { AlertCircle, RotateCcw, Home } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <main className="min-h-screen flex items-center justify-center p-6">
          <div className="text-center max-w-md">
            <AlertCircle
              size={48}
              className="mx-auto mb-4"
              style={{ color: "var(--color-danger)" }}
            />
            <h1 className="text-xl font-bold mb-2">出现错误</h1>
            <p
              className="text-sm mb-6"
              style={{ color: "var(--color-text-secondary)" }}
            >
              {error.message || "发生了未知错误，请重试。"}
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={reset}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded text-sm font-medium transition-colors"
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
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded text-sm font-medium transition-colors border"
                style={{
                  borderColor: "var(--color-border)",
                  color: "var(--color-text-secondary)",
                }}
              >
                <Home size={14} />
                返回列表
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
