"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import { SkeletonCard, SkeletonLine } from "@/components/Skeleton";
import "@uiw/react-md-editor/markdown-editor.css";

// @uiw/react-md-editor 依赖浏览器 API，必须禁用 SSR
const MDEditor = dynamic(
  () => import("@uiw/react-md-editor/nohighlight").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="p-6">
        <SkeletonCard />
        <div className="mt-4 space-y-2">
          <SkeletonLine width="80%" />
          <SkeletonLine width="60%" />
          <SkeletonLine width="40%" />
        </div>
      </div>
    ),
  }
);

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  /** 是否显示工具栏 */
  toolbar?: boolean;
  /** 编辑器高度 */
  height?: number;
  /** 占位文本 */
  placeholder?: string;
  /** 文字选中回调：返回选中文本和光标位置 */
  onSelectionChange?: (text: string, start: number, end: number) => void;
}

export default function MarkdownEditor({
  value,
  onChange,
  toolbar = true,
  height = 500,
  placeholder = "开始创作...",
  onSelectionChange,
}: MarkdownEditorProps) {
  const [mounted, setMounted] = useState(false);
  const [colorMode, setColorMode] = useState<"light" | "dark">("dark");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    // 读取当前主题
    const stored = localStorage.getItem("theme");
    setColorMode(stored === "light" ? "light" : "dark");
  }, []);

  // 检测编辑器中的文字选中
  useEffect(() => {
    if (!mounted || !onSelectionChange) return;

    const container = containerRef.current;
    if (!container) return;

    function detectSelection() {
      // 延迟一帧，确保浏览器完成选区更新
      requestAnimationFrame(() => {
        const el = document.activeElement;
        if (!el || !(el instanceof HTMLTextAreaElement)) return;
        if (!container!.contains(el)) return;

        const { selectionStart, selectionEnd, value: taValue } = el;
        if (selectionStart === selectionEnd) {
          onSelectionChange!("", 0, 0);
        } else {
          const selected = taValue.substring(selectionStart, selectionEnd);
          onSelectionChange!(selected, selectionStart, selectionEnd);
        }
      });
    }

    container.addEventListener("mouseup", detectSelection);
    container.addEventListener("keyup", detectSelection);
    return () => {
      container.removeEventListener("mouseup", detectSelection);
      container.removeEventListener("keyup", detectSelection);
    };
  }, [mounted, onSelectionChange]);

  if (!mounted) {
    return (
      <div className="p-6">
        <SkeletonCard />
        <div className="mt-4 space-y-2">
          <SkeletonLine width="80%" />
          <SkeletonLine width="60%" />
          <SkeletonLine width="40%" />
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} data-color-mode={colorMode}>
      <MDEditor
        value={value}
        onChange={(val) => onChange(val || "")}
        preview="live"
        height={height}
        visibleDragbar={false}
        hideToolbar={!toolbar}
        textareaProps={{
          placeholder,
        }}
      />
    </div>
  );
}

/**
 * 自动保存 Hook：3 秒防抖 + 失焦时立即保存
 */
export function useAutoSave(
  content: string,
  chapterId: number | null,
  novelId: number
) {
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "unsaved">("saved");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef<string>(content);

  const doSave = useCallback(
    async (text: string) => {
      if (!chapterId) return;
      setSaveStatus("saving");
      try {
        const res = await fetch(`/api/chapters/${chapterId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: text }),
        });
        if (!res.ok) throw new Error(`保存失败 (${res.status})`);
        lastSavedRef.current = text;
        setSaveStatus("saved");
        // 清除 localStorage 备份（已同步到服务端）
        localStorage.removeItem(`draft-chapter-${chapterId}`);
      } catch {
        setSaveStatus("unsaved");
        // 保存失败时备份到 localStorage
        localStorage.setItem(`draft-chapter-${chapterId}`, text);
      }
    },
    [chapterId]
  );

  // 3 秒防抖自动保存
  useEffect(() => {
    if (content === lastSavedRef.current) return;
    setSaveStatus("unsaved");

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      doSave(content);
    }, 3000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [content, doSave]);

  // 失焦时立即保存
  const handleBlur = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (content !== lastSavedRef.current) {
      doSave(content);
    }
  }, [content, doSave]);

  // 页面关闭前提醒未保存内容
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (content !== lastSavedRef.current) {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [content]);

  return { saveStatus, handleBlur };
}
