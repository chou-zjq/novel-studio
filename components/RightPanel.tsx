"use client";

import { useState, useEffect } from "react";
import InfoPanel from "@/components/InfoPanel";
import AIConsole from "@/components/AIConsole";
import { Info, Sparkles } from "lucide-react";

type Tab = "info" | "ai";

interface RightPanelProps {
  novelId: number;
  chapterId?: number;
  selectedText?: string;
  selectionStart?: number;
  selectionEnd?: number;
  chapterContent?: string;
  defaultTab?: Tab;
  onTabChange?: (tab: Tab) => void;
  onInsertText?: (text: string) => void;
  /** 内容驱动替换：newText 替换 originalText（在全文搜索定位）。返回 true 表示成功 */
  onReplaceSelection?: (newText: string, originalText: string) => boolean;
}

export default function RightPanel({
  novelId,
  chapterId,
  selectedText,
  selectionStart = 0,
  selectionEnd = 0,
  chapterContent,
  defaultTab = "info",
  onTabChange,
  onInsertText,
  onReplaceSelection,
}: RightPanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>(defaultTab);

  // 父组件可以控制默认标签
  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  function handleTabChange(tab: Tab) {
    setActiveTab(tab);
    onTabChange?.(tab);
  }

  const tabs: { key: Tab; label: string; icon: React.ElementType }[] = [
    { key: "info", label: "信息", icon: Info },
    { key: "ai", label: "AI", icon: Sparkles },
  ];

  return (
    <div className="h-full flex flex-col">
      {/* 标签栏 */}
      <div
        className="flex shrink-0 border-b"
        style={{ borderColor: "var(--color-border)" }}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium transition-colors relative`}
              style={{
                color: isActive
                  ? "var(--color-accent)"
                  : "var(--color-text-muted)",
                borderBottom: isActive
                  ? `2px solid var(--color-accent)`
                  : "2px solid transparent",
              }}
            >
              <Icon size={13} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 内容区域 — 两个面板始终挂载，用 display 切换以保留聊天状态 */}
      <div className="flex-1 overflow-hidden">
        <div style={{ display: activeTab === "info" ? "block" : "none", height: "100%" }}>
          <InfoPanel novelId={novelId} chapterId={chapterId} />
        </div>
        <div style={{ display: activeTab === "ai" ? "block" : "none", height: "100%" }}>
          <AIConsole
            novelId={novelId}
            chapterId={chapterId}
            selectedText={selectedText}
            selectionStart={selectionStart}
            selectionEnd={selectionEnd}
            chapterContent={chapterContent}
            onInsertText={onInsertText}
            onReplaceSelection={onReplaceSelection}
          />
        </div>
      </div>
    </div>
  );
}
