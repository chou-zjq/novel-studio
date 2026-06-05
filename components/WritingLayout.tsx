"use client";

import { useState, ReactNode } from "react";
import StructureTree from "@/components/StructureTree";
import InfoPanel from "@/components/InfoPanel";
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, ListTree, BookOpen, Info } from "lucide-react";

interface WritingLayoutProps {
  novelId: number;
  chapterId?: number;
  leftPanel: ReactNode;
  centerPanel: ReactNode;
  /** 自定义右面板，不传则默认显示 InfoPanel */
  rightPanel?: ReactNode;
}

export default function WritingLayout({
  novelId,
  chapterId,
  leftPanel,
  centerPanel,
  rightPanel,
}: WritingLayoutProps) {
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  // 移动端：当前显示的面板
  const [mobilePanel, setMobilePanel] = useState<"structure" | "editor" | "info">("editor");

  return (
    <>
      {/* 桌面端：三面板布局（md+）*/}
      <div className="hidden md:flex h-[calc(100vh-0px)]">
        {/* 左侧面板 — 结构树 */}
        <div
          className="shrink-0 border-r overflow-hidden transition-all duration-200"
          style={{
            width: leftOpen ? "260px" : "0px",
            borderColor: leftOpen ? "var(--color-border)" : "transparent",
            backgroundColor: "var(--color-bg-secondary)",
          }}
        >
          {leftOpen && leftPanel}
        </div>

        {/* 左面板切换按钮 */}
        <button
          onClick={() => setLeftOpen(!leftOpen)}
          className="shrink-0 flex items-center justify-center w-6 hover:bg-[var(--color-bg-secondary)] transition-colors"
          style={{
            color: "var(--color-text-muted)",
            borderRight: `1px solid var(--color-border)`,
          }}
          title={leftOpen ? "收起结构" : "展开结构"}
        >
          {leftOpen ? <PanelLeftClose size={14} /> : <PanelLeftOpen size={14} />}
        </button>

        {/* 中间面板 — 编辑器 */}
        <div className="flex-1 min-w-0 overflow-hidden">
          {centerPanel}
        </div>

        {/* 右面板切换按钮 */}
        <button
          onClick={() => setRightOpen(!rightOpen)}
          className="shrink-0 flex items-center justify-center w-6 hover:bg-[var(--color-bg-secondary)] transition-colors"
          style={{
            color: "var(--color-text-muted)",
            borderLeft: `1px solid var(--color-border)`,
          }}
          title={rightOpen ? "收起信息" : "展开信息"}
        >
          {rightOpen ? <PanelRightClose size={14} /> : <PanelRightOpen size={14} />}
        </button>

        {/* 右侧面板 — 信息 */}
        <div
          className="shrink-0 border-l overflow-hidden transition-all duration-200"
          style={{
            width: rightOpen ? "280px" : "0px",
            borderColor: rightOpen ? "var(--color-border)" : "transparent",
            backgroundColor: "var(--color-bg-secondary)",
          }}
        >
          {rightOpen && (rightPanel ?? <InfoPanel novelId={novelId} chapterId={chapterId} />)}
        </div>
      </div>

      {/* 移动端：单面板 + 底部切换栏（<md）*/}
      <div className="flex md:hidden flex-col h-[calc(100vh-0px)]">
        {/* 主内容区 */}
        <div className="flex-1 overflow-hidden">
          {mobilePanel === "structure" && leftPanel}
          {mobilePanel === "editor" && centerPanel}
          {mobilePanel === "info" && (rightPanel ?? <InfoPanel novelId={novelId} chapterId={chapterId} />)}
        </div>

        {/* 底部切换栏 */}
        <div
          className="shrink-0 flex border-t"
          style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-bg-secondary)" }}
        >
          <MobileTab
            icon={<ListTree size={16} />}
            label="结构"
            active={mobilePanel === "structure"}
            onClick={() => setMobilePanel("structure")}
          />
          <MobileTab
            icon={<BookOpen size={16} />}
            label="编辑"
            active={mobilePanel === "editor"}
            onClick={() => setMobilePanel("editor")}
          />
          <MobileTab
            icon={<Info size={16} />}
            label="信息"
            active={mobilePanel === "info"}
            onClick={() => setMobilePanel("info")}
          />
        </div>
      </div>
    </>
  );
}

function MobileTab({
  icon,
  label,
  active,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex-1 flex flex-col items-center justify-center py-2 text-[11px] transition-colors"
      style={{
        color: active ? "var(--color-accent)" : "var(--color-text-muted)",
        borderTop: active ? "2px solid var(--color-accent)" : "2px solid transparent",
      }}
    >
      {icon}
      <span className="mt-0.5">{label}</span>
    </button>
  );
}
