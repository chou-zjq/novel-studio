"use client";

import { useState, useEffect, useCallback } from "react";
import { Menu, X } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { useNovelShortcuts } from "@/components/useKeyboardShortcuts";

export default function ResponsiveLayout({
  novelId,
  novelTitle,
  children,
  pendingCount = 0,
}: {
  novelId: number;
  novelTitle: string;
  children: React.ReactNode;
  pendingCount?: number;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // 键盘快捷键
  useNovelShortcuts(novelId);

  // 移动端打开侧边栏时禁止背景滚动
  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  // Esc 关闭侧边栏
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && sidebarOpen) {
        setSidebarOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [sidebarOpen]);

  const close = useCallback(() => setSidebarOpen(false), []);

  return (
    <div className="flex min-h-screen">
      {/* 桌面端：固定侧边栏 */}
      <div className="hidden md:block">
        <Sidebar novelId={novelId} novelTitle={novelTitle} pendingCount={pendingCount} />
      </div>

      {/* 移动端：抽屉 + 遮罩 */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-opacity duration-200 ${
          sidebarOpen ? "pointer-events-auto" : "pointer-events-none opacity-0"
        }`}
      >
        {/* 遮罩 */}
        <div
          className="absolute inset-0 bg-black/50 transition-opacity duration-200"
          style={{ opacity: sidebarOpen ? 1 : 0 }}
          onClick={close}
        />
        {/* 侧边栏 */}
        <div
          className="relative z-50 w-56 h-full transition-transform duration-200"
          style={{ transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)" }}
        >
          <Sidebar novelId={novelId} novelTitle={novelTitle} pendingCount={pendingCount} />
        </div>
      </div>

      {/* 移动端关闭按钮 */}
      {sidebarOpen && (
        <button
          onClick={close}
          className="fixed top-3 left-[14rem] z-[60] md:hidden p-1 rounded-full bg-black/40"
          aria-label="关闭菜单"
        >
          <X size={16} color="#fff" />
        </button>
      )}

      {/* 内容区 */}
      <main className="flex-1 min-w-0">
        {/* 移动端顶部栏 */}
        <div
          className="md:hidden flex items-center gap-3 px-4 py-3 border-b"
          style={{ borderColor: "var(--color-border)" }}
        >
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 rounded"
            style={{ color: "var(--color-text-secondary)" }}
            aria-label="打开菜单"
          >
            <Menu size={20} />
          </button>
          <span
            className="font-semibold text-sm truncate"
            style={{ color: "var(--color-text-primary)" }}
          >
            {novelTitle}
          </span>
        </div>

        {children}
      </main>
    </div>
  );
}
