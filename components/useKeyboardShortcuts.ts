"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * 小说工作区键盘快捷键
 *
 * 设计原则：
 * - 避开浏览器原生快捷键（Ctrl+S, Ctrl+P 等）
 * - 使用 Ctrl+Shift 组合避免冲突
 * - 所有快捷键在输入框（input/textarea）内自动禁用，避免干扰打字
 */
export function useNovelShortcuts(novelId: number) {
  const router = useRouter();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // 在输入框内不触发快捷键
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      const mod = e.ctrlKey || e.metaKey;

      if (mod && e.shiftKey) {
        switch (e.key.toLowerCase()) {
          case "c":
            e.preventDefault();
            router.push(`/novels/${novelId}/characters`);
            break;
          case "w":
            e.preventDefault();
            router.push(`/novels/${novelId}/world-settings`);
            break;
          case "o":
            e.preventDefault();
            router.push(`/novels/${novelId}/chapters`);
            break;
          case "t":
            e.preventDefault();
            router.push(`/novels/${novelId}/timeline-events`);
            break;
          case "d":
            e.preventDefault();
            router.push(`/novels/${novelId}`);
            break;
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [novelId, router]);
}
