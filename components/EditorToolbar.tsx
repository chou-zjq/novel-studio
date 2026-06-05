"use client";

import { Check, Loader2, AlertCircle, Maximize2, Minimize2, EyeOff, Sparkles, Key } from "lucide-react";

interface EditorToolbarProps {
  wordCount: number;
  paragraphCount: number;
  estimatedReadTime: number;
  saveStatus: "saved" | "saving" | "unsaved";
  isFullscreen: boolean;
  isZenMode: boolean;
  onToggleFullscreen: () => void;
  onToggleZenMode: () => void;
  chapterTitle?: string;
  onAnalyze?: () => void;
  analyzing?: boolean;
  onOpenKeyDialog?: () => void;
  targetWordCount?: number;
  /** AI 控制台相关 */
  hasSelection?: boolean;
  onToggleAIConsole?: () => void;
  aiConsoleOpen?: boolean;
}

const statusConfig = {
  saved: { icon: Check, label: "已保存", color: "var(--color-accent)" },
  saving: { icon: Loader2, label: "保存中...", color: "var(--color-text-muted)" },
  unsaved: { icon: AlertCircle, label: "未保存", color: "#f59e0b" },
};

export default function EditorToolbar({
  wordCount,
  paragraphCount,
  estimatedReadTime,
  saveStatus,
  isFullscreen,
  isZenMode,
  onToggleFullscreen,
  onToggleZenMode,
  chapterTitle,
  onAnalyze,
  analyzing = false,
  onOpenKeyDialog,
  targetWordCount,
  hasSelection = false,
  onToggleAIConsole,
  aiConsoleOpen = false,
}: EditorToolbarProps) {
  const status = statusConfig[saveStatus];
  const StatusIcon = status.icon;

  return (
    <div
      className="flex items-center gap-4 px-4 py-2 border-b text-xs flex-wrap"
      style={{
        borderColor: "var(--color-border)",
        backgroundColor: "var(--color-bg-secondary)",
      }}
    >
      {/* 章节标题 */}
      {chapterTitle && (
        <span className="font-medium text-sm truncate" style={{ color: "var(--color-text-primary)" }}>
          {chapterTitle}
        </span>
      )}

      <div className="flex-1" />

      {/* 统计信息 */}
      <span style={{ color: "var(--color-text-muted)" }}>
        {wordCount.toLocaleString()} 字
      </span>
      <span style={{ color: "var(--color-text-muted)" }}>
        {paragraphCount} 段
      </span>
      <span style={{ color: "var(--color-text-muted)" }}>
        约 {estimatedReadTime} 分钟
      </span>

      {/* 目标字数进度 */}
      {targetWordCount && targetWordCount > 0 && (
        <>
          <div className="w-px h-3" style={{ backgroundColor: "var(--color-border)" }} />
          <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>
            {wordCount} / {targetWordCount.toLocaleString()}
          </span>
          {/* 进度条 */}
          <div
            className="h-1.5 rounded-full w-16 overflow-hidden"
            style={{ backgroundColor: "var(--color-border)" }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${Math.min(100, (wordCount / targetWordCount) * 100)}%`,
                backgroundColor:
                  wordCount >= targetWordCount ? "#10b981" : "var(--color-accent)",
              }}
            />
          </div>
        </>
      )}

      <div
        className="w-px h-3"
        style={{ backgroundColor: "var(--color-border)" }}
      />

      {/* 保存状态 */}
      <span
        className="inline-flex items-center gap-1"
        style={{ color: status.color }}
      >
        <StatusIcon
          size={12}
          className={saveStatus === "saving" ? "animate-spin" : ""}
        />
        {status.label}
      </span>

      {/* AI 助手按钮 — 切换右侧 AI 控制台 */}
      {onToggleAIConsole && (
        <button
          onClick={onToggleAIConsole}
          className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors"
          style={{
            color: aiConsoleOpen ? "#fff" : "var(--color-accent)",
            backgroundColor: aiConsoleOpen
              ? "var(--color-accent)"
              : "transparent",
            border: aiConsoleOpen
              ? "none"
              : "1px solid var(--color-accent)",
          }}
          title={aiConsoleOpen ? "关闭 AI 助手" : "打开 AI 助手"}
        >
          <Sparkles size={13} />
          AI{hasSelection ? " (已选中)" : ""}
        </button>
      )}

      {/* AI 分析按钮 */}
      {onAnalyze && (
        <>
          <button
            onClick={onAnalyze}
            disabled={analyzing}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors hover:bg-[var(--color-border)]"
            style={{ color: "var(--color-accent)", opacity: analyzing ? 0.5 : 1 }}
            title="AI 分析本章内容"
          >
            <Sparkles size={13} className={analyzing ? "animate-pulse" : ""} />
            {analyzing ? "分析中..." : "AI 分析"}
          </button>
          {onOpenKeyDialog && (
            <button
              onClick={onOpenKeyDialog}
              className="p-1 rounded hover:bg-[var(--color-border)] transition-colors"
              title="AI API 设置"
              style={{ color: "var(--color-text-muted)" }}
            >
              <Key size={13} />
            </button>
          )}
        </>
      )}

      {/* 模式按钮 */}
      <button
        onClick={onToggleFullscreen}
        className="p-1 rounded hover:bg-[var(--color-border)] transition-colors"
        title={isFullscreen ? "退出全屏" : "全屏写作"}
        style={{ color: "var(--color-text-secondary)" }}
      >
        {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
      </button>

      <button
        onClick={onToggleZenMode}
        className="p-1 rounded hover:bg-[var(--color-border)] transition-colors"
        title={isZenMode ? "退出专注模式" : "专注模式"}
        style={{
          color: isZenMode ? "var(--color-accent)" : "var(--color-text-secondary)",
        }}
      >
        <EyeOff size={14} />
      </button>
    </div>
  );
}

/** 计算工具函数 */
export function computeStats(content: string) {
  const text = content || "";
  // 中文字数（中文字符 + 英文单词）
  const chineseChars = (text.match(/[一-鿿]/g) || []).length;
  const englishWords = (text.match(/[a-zA-Z]+/g) || []).length;
  const wordCount = chineseChars + englishWords;
  // 段落数
  const paragraphs = text
    .split("\n")
    .filter((p) => p.trim().length > 0).length;
  // 预计阅读时间（中文约 300 字/分钟）
  const readTime = Math.max(1, Math.ceil(wordCount / 300));

  return { wordCount, paragraphCount: paragraphs, estimatedReadTime: readTime };
}
