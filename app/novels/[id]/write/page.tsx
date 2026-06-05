"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { use } from "react";
import MarkdownEditor, { useAutoSave } from "@/components/MarkdownEditor";
import EditorToolbar, { computeStats } from "@/components/EditorToolbar";
import StructureTree from "@/components/StructureTree";
import WritingLayout from "@/components/WritingLayout";
import RightPanel from "@/components/RightPanel";
import { PenLine, BookOpen, Key } from "lucide-react";
import ApiKeyDialog from "@/components/ApiKeyDialog";

export default function WritePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const novelId = parseInt(id);

  // 当前正在编辑的章节（null = 未选择）
  const [chapterId, setChapterId] = useState<number | null>(null);
  const [chapterTitle, setChapterTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const contentRef = useRef(content);
  contentRef.current = content; // 始终指向最新内容，避免闭包陷阱
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeMsg, setAnalyzeMsg] = useState("");
  const [keyDialogOpen, setKeyDialogOpen] = useState(false);
  const [targetWordCount, setTargetWordCount] = useState<number | undefined>();

  // 选区状态（传给 AI 控制台）
  const [selectedText, setSelectedText] = useState("");
  const [selectionStart, setSelectionStart] = useState(0);
  const [selectionEnd, setSelectionEnd] = useState(0);

  // AI 控制台状态
  const [aiConsoleOpen, setAiConsoleOpen] = useState(false);

  // 窗口高度（响应 resize）
  const [winHeight, setWinHeight] = useState(0);
  useEffect(() => {
    setWinHeight(window.innerHeight);
    const onResize = () => setWinHeight(window.innerHeight);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // 自动保存
  const { saveStatus, handleBlur } = useAutoSave(content, chapterId, novelId);

  // 加载章节内容
  const loadChapter = useCallback(
    (chId: number) => {
      setLoading(true);
      setChapterId(chId);
      fetch(`/api/chapters/${chId}`)
        .then((r) => {
          if (!r.ok) throw new Error("加载失败");
          return r.json();
        })
        .then((data) => {
          setChapterTitle(data.title);
          setTargetWordCount(data.targetWordCount ?? undefined);
          const draft = localStorage.getItem(`draft-chapter-${chId}`);
          setContent(draft ?? data.content ?? "");
          setLoading(false);
          // 更新 URL 但不触发导航
          window.history.replaceState(null, "", `/novels/${novelId}/write/${chId}`);
        })
        .catch(() => setLoading(false));
    },
    [novelId]
  );

  const handleAnalyze = useCallback(async () => {
    if (!chapterId || !content.trim()) return;

    // 先检查是否有 API Key
    const cfgRes = await fetch("/api/settings/ai-key");
    const cfg = await cfgRes.json();
    const hasKey = cfg.providers?.[cfg.active]?.configured;
    if (!hasKey) {
      setKeyDialogOpen(true);
      return;
    }

    setAnalyzing(true);
    setAnalyzeMsg("");
    try {
      const res = await fetch(`/api/novels/${novelId}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapterId }),
      });
      const data = await res.json();
      if (data.success) {
        const s = data.summary;
        setAnalyzeMsg(
          `发现 ${s.new_characters} 角色, ${s.new_relationships} 关系, ${s.new_locations} 地点, ${s.new_organizations} 组织, ${s.new_events} 事件${s.conflicts > 0 ? `, ${s.conflicts} 冲突` : ""}`
        );
      } else {
        setAnalyzeMsg(data.error || "分析失败");
      }
    } catch {
      setAnalyzeMsg("分析请求失败");
    } finally {
      setAnalyzing(false);
    }
  }, [chapterId, content, novelId]);

  // AI 控制台回调：插入文字到编辑器（选区位置或文末）
  const handleInsertText = useCallback(
    (text: string) => {
      const current = contentRef.current;
      const insertPos = selectionEnd > 0 ? selectionEnd : current.length;
      const separator = current.length > 0 && insertPos < current.length ? "\n\n" : "";
      const newContent =
        current.substring(0, insertPos) + separator + text + current.substring(insertPos);
      setContent(newContent);
    },
    [selectionEnd]
  );

  /**
   * 尝试在内容中查找 originalText，支持多种匹配策略
   */
  function findTextInContent(content: string, search: string): number {
    // 策略 1：精确匹配
    const exact = content.indexOf(search);
    if (exact !== -1) return exact;

    // 策略 2：去除首尾空白后匹配
    const trimmedSearch = search.trim();
    const trimmedIdx = content.indexOf(trimmedSearch);
    if (trimmedIdx !== -1) return trimmedIdx;

    // 策略 3：用原文的第一行定位
    const firstLine = search.trim().split("\n")[0].trim();
    if (firstLine.length >= 5) {
      const lineIdx = content.indexOf(firstLine);
      if (lineIdx !== -1) return lineIdx;
    }

    // 策略 4：折叠所有空白为单空格进行模糊匹配
    const collapse = (s: string) => s.replace(/\s+/g, " ").trim();
    const collapsedSearch = collapse(search);
    if (collapsedSearch.length >= 10) {
      const searchHead = collapsedSearch.slice(0, 20).replace(/\s+/g, "");
      for (let i = 0; i < content.length; i++) {
        if (!/\s/.test(content[i])) {
          const slice = content.slice(i).replace(/\s+/g, "");
          if (slice.startsWith(searchHead)) return i;
        }
      }
    }

    return -1;
  }

  // AI 控制台回调：内容驱动的文本替换
  const handleReplaceSelection = useCallback(
    (newText: string, originalText: string): boolean => {
      if (!originalText) return false;

      const current = contentRef.current;
      const matchIndex = findTextInContent(current, originalText);

      if (matchIndex === -1) return false;

      const newContent =
        current.substring(0, matchIndex) +
        newText +
        current.substring(matchIndex + originalText.length);

      setContent(newContent);
      setSelectedText("");
      return true;
    },
    []
  );

  const toggleFullscreen = useCallback(() => setIsFullscreen((v) => !v), []);
  const toggleZenMode = useCallback(() => {
    setIsZenMode((v) => !v);
    setIsFullscreen((v) => !v);
  }, []);

  // Esc 退出全屏/专注
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && (isFullscreen || isZenMode)) {
        setIsFullscreen(false);
        setIsZenMode(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isFullscreen, isZenMode]);

  const stats = computeStats(content);

  return (
    <div
      onBlur={handleBlur}
      className="h-screen flex flex-col"
      style={{ backgroundColor: "var(--color-bg)" }}
    >
      {/* 工具栏 */}
      {chapterId && !isZenMode && (
        <>
        <EditorToolbar
          wordCount={stats.wordCount}
          paragraphCount={stats.paragraphCount}
          estimatedReadTime={stats.estimatedReadTime}
          saveStatus={saveStatus}
          isFullscreen={isFullscreen}
          isZenMode={isZenMode}
          onToggleFullscreen={toggleFullscreen}
          onToggleZenMode={toggleZenMode}
          chapterTitle={chapterTitle}
          onAnalyze={handleAnalyze}
          analyzing={analyzing}
          onOpenKeyDialog={() => setKeyDialogOpen(true)}
          targetWordCount={targetWordCount}
          hasSelection={selectedText.length > 0}
          onToggleAIConsole={() => setAiConsoleOpen((v) => !v)}
          aiConsoleOpen={aiConsoleOpen}
        />
        {analyzeMsg && (
          <div className="px-4 py-1.5 text-xs" style={{ color: "var(--color-accent)", backgroundColor: "var(--color-accent-light)" }}>
            {analyzeMsg}
            <Link
              href={`/novels/${novelId}/pending`}
              className="ml-2 underline"
              style={{ color: "var(--color-accent)" }}
            >
              查看 →
            </Link>
          </div>
        )}
        </>
      )}

      {/* 没有选中章节时的顶栏 */}
      {!chapterId && (
        <div
          className="flex items-center gap-3 px-4 py-2 border-b"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-bg-secondary)",
          }}
        >
          <PenLine size={18} style={{ color: "var(--color-accent)" }} />
          <span className="font-semibold text-sm" style={{ color: "var(--color-text-primary)" }}>
            创作中心
          </span>
          <div className="flex-1" />
          <button
            onClick={() => setKeyDialogOpen(true)}
            className="p-1.5 rounded hover:bg-[var(--color-border)] transition-colors"
            title="AI API 设置"
            style={{ color: "var(--color-text-muted)" }}
          >
            <Key size={16} />
          </button>
        </div>
      )}

      {/* API Key 弹窗 */}
      <ApiKeyDialog
        open={keyDialogOpen}
        onClose={() => setKeyDialogOpen(false)}
        onSaved={() => setKeyDialogOpen(false)}
      />

      {/* 三面板 / 全屏 */}
      {isFullscreen ? (
        <div className="flex-1 overflow-auto">
          {chapterId ? (
            <MarkdownEditor
              value={content}
              onChange={setContent}
              toolbar={!isZenMode}
              height={winHeight - (isZenMode ? 0 : 40)}
              onSelectionChange={(text, start, end) => {
                // 只在有实际选区时更新，避免失焦时清空导致删除/替换操作失效
                if (text) {
                  setSelectedText(text);
                  setSelectionStart(start);
                  setSelectionEnd(end);
                }
              }}
            />
          ) : (
            <WelcomePlaceholder />
          )}
        </div>
      ) : (
        <WritingLayout
          novelId={novelId}
          chapterId={chapterId ?? undefined}
          leftPanel={
            <StructureTree
              novelId={novelId}
              currentChapterId={chapterId ?? undefined}
              onSelectChapter={loadChapter}
            />
          }
          centerPanel={
            chapterId ? (
              <div className="h-full overflow-auto">
                <MarkdownEditor
                  value={content}
                  onChange={setContent}
                  toolbar={!isZenMode}
                  height={winHeight - 40}
                  onSelectionChange={(text, start, end) => {
                    // 只在有实际选区时更新，避免失焦时清空导致删除/替换操作失效
                    if (text) {
                      setSelectedText(text);
                      setSelectionStart(start);
                      setSelectionEnd(end);
                    }
                  }}
                />
              </div>
            ) : (
              <WelcomePlaceholder />
            )
          }
          rightPanel={
            <RightPanel
              novelId={novelId}
              chapterId={chapterId ?? undefined}
              selectedText={selectedText}
              selectionStart={selectionStart}
              selectionEnd={selectionEnd}
              chapterContent={content}
              defaultTab={aiConsoleOpen ? "ai" : "info"}
              onTabChange={(tab) => setAiConsoleOpen(tab === "ai")}
              onInsertText={handleInsertText}
              onReplaceSelection={handleReplaceSelection}
            />
          }
        />
      )}
    </div>
  );
}

function WelcomePlaceholder() {
  // 从 URL 获取 novelId
  const pathParts = typeof window !== "undefined" ? window.location.pathname.split("/") : [];
  const novelId = pathParts[2] || "";

  return (
    <div className="h-full flex items-center justify-center">
      <div className="text-center max-w-xs">
        <BookOpen
          size={56}
          className="mx-auto mb-5"
          style={{ color: "var(--color-text-muted)", opacity: 0.5 }}
        />
        <p
          className="text-lg font-medium mb-2"
          style={{ color: "var(--color-text-primary)" }}
        >
          选择章节开始写作
        </p>
        <p className="mb-4" style={{ color: "var(--color-text-muted)" }}>
          在左侧结构树中点击任意章节，
          <br />
          即可在此处开始正文创作。
        </p>
        <Link
          href={`/novels/${novelId}/chapters/new`}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
          style={{
            backgroundColor: "var(--color-accent)",
            color: "#fff",
          }}
        >
          <PenLine size={14} />
          快速创建第一章
        </Link>
      </div>
    </div>
  );
}
