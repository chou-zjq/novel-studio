"use client";

import { useState, useEffect, use, useCallback, useRef } from "react";
import MarkdownEditor, { useAutoSave } from "@/components/MarkdownEditor";
import EditorToolbar, { computeStats } from "@/components/EditorToolbar";
import StructureTree from "@/components/StructureTree";
import RightPanel from "@/components/RightPanel";
import WritingLayout from "@/components/WritingLayout";
import { Loader2 } from "lucide-react";

export default function WriteChapterPage({
  params,
}: {
  params: Promise<{ id: string; chapterId: string }>;
}) {
  const { id, chapterId: chapterIdStr } = use(params);
  const novelId = parseInt(id);
  const chapterId = parseInt(chapterIdStr);

  const [content, setContent] = useState("");
  const [initialContent, setInitialContent] = useState("");
  const [chapterTitle, setChapterTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);

  // 选区追踪（文字 + 起止位置）
  const [selectedText, setSelectedText] = useState("");
  const [selectionStart, setSelectionStart] = useState(0);
  const [selectionEnd, setSelectionEnd] = useState(0);
  const contentRef = useRef(content);
  contentRef.current = content; // 始终指向最新内容，避免闭包陷阱

  // 右面板标签
  const [rightTab, setRightTab] = useState<"info" | "ai">("info");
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
  useEffect(() => {
    fetch(`/api/chapters/${chapterId}`)
      .then((r) => {
        if (!r.ok) throw new Error("章节不存在");
        return r.json();
      })
      .then((data) => {
        if (data.novelId !== novelId) throw new Error("章节不存在");
        setChapterTitle(data.title);
        // 先尝试从 localStorage 恢复草稿
        const draft = localStorage.getItem(`draft-chapter-${chapterId}`);
        const text = draft ?? data.content ?? "";
        setContent(text);
        setInitialContent(text);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, [chapterId, novelId]);

  // 全屏：隐藏左右面板
  const toggleFullscreen = useCallback(() => {
    setIsFullscreen((v) => !v);
  }, []);

  // 专注模式：隐藏工具栏和左右面板
  const toggleZenMode = useCallback(() => {
    setIsZenMode((v) => !v);
    if (!isZenMode) setIsFullscreen(true);
    else setIsFullscreen(false);
  }, [isZenMode]);

  // 选区变化回调
  const handleSelectionChange = useCallback(
    (text: string, start: number, end: number) => {
      if (text) {
        setSelectedText(text);
        setSelectionStart(start);
        setSelectionEnd(end);
      }
      // 没有有效选区时不清空状态（保留上次选区，用于失焦场景）
    },
    []
  );

  // 插入文字到编辑器（追加到文末）
  const handleInsertText = useCallback(
    (text: string) => {
      const current = contentRef.current;
      // 如果有选中位置，在选中处插入；否则追加到文末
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
   * 返回匹配位置，-1 表示未找到
   *
   * 为什么需要多策略？
   * AI 返回的【原文】可能因换行/空格差异与编辑器实际内容略有不同。
   * 逐级降级匹配：精确 → trim → 首行定位 → 折叠空白
   */
  function findTextInContent(content: string, search: string): number {
    // 策略 1：精确匹配
    const exact = content.indexOf(search);
    if (exact !== -1) {
      console.log("[WritePage] → 精确匹配成功，位置:", exact);
      return exact;
    }

    // 策略 2：去除首尾空白后匹配
    const trimmedSearch = search.trim();
    const trimmedIdx = content.indexOf(trimmedSearch);
    if (trimmedIdx !== -1) {
      console.log("[WritePage] → trim 匹配成功，位置:", trimmedIdx);
      return trimmedIdx;
    }

    // 策略 3：用原文的第一行（去掉空白）在内容中定位
    const firstLine = search.trim().split("\n")[0].trim();
    if (firstLine.length >= 5) {
      const lineIdx = content.indexOf(firstLine);
      if (lineIdx !== -1) {
        console.log("[WritePage] → 首行匹配成功，位置:", lineIdx);
        return lineIdx;
      }
    }

    // 策略 4：折叠所有空白为单空格，进行模糊匹配
    const collapse = (s: string) => s.replace(/\s+/g, " ").trim();
    const collapsedSearch = collapse(search);
    if (collapsedSearch.length >= 10) {
      // 取搜索文本的前 20 个非空字符作为定位锚点
      const searchHead = collapsedSearch.slice(0, 20).replace(/\s+/g, "");
      // 在原始 content 中找到第一个非空白字符的起始位置，逐位置尝试匹配
      for (let i = 0; i < content.length; i++) {
        if (!/\s/.test(content[i])) {
          const slice = content.slice(i).replace(/\s+/g, "");
          if (slice.startsWith(searchHead)) {
            return i;
          }
        }
      }
    }

    console.warn("[WritePage] → 所有匹配策略均失败");
    return -1;
  }

  /**
   * 内容驱动的文本替换：在全文搜索 AI 定位到的原文并替换
   *
   * 为什么用内容搜索而非位置？
   * - AI 能读取全文，定位到用户想修改的段落
   * - 位置可能因用户编辑而变化，但文本内容是稳定的
   * - 支持"删掉开头那段"这种不需要手动选中的自然语言指令
   *
   * 为什么需要多策略匹配？
   * - AI 返回的【原文】可能有空白字符差异（换行/空格）
   * - 精确匹配失败时，逐级降级到更宽松的匹配策略
   */
  const handleReplaceSelection = useCallback(
    (newText: string, originalText: string): boolean => {
      console.log("[WritePage] ====== handleReplaceSelection ======");
      console.log("[WritePage] originalText (first 100):", originalText.slice(0, 100));
      console.log("[WritePage] originalText length:", originalText.length);
      console.log("[WritePage] newText length:", newText.length);
      console.log("[WritePage] content length:", contentRef.current.length);
      console.log("[WritePage] content (first 100):", contentRef.current.slice(0, 100));

      if (!originalText) {
        console.log("[WritePage] -> 原文为空，跳过替换");
        return false;
      }

      const current = contentRef.current;
      const matchIndex = findTextInContent(current, originalText);

      if (matchIndex === -1) {
        console.warn("[WritePage] -> 未在章节中找到匹配原文！");
        console.warn("[WritePage] 搜索目标:", JSON.stringify(originalText.slice(0, 80)));
        console.warn("[WritePage] 章节开头:", JSON.stringify(current.slice(0, 80)));
        return false;
      }

      const newContent =
        current.substring(0, matchIndex) +
        newText +
        current.substring(matchIndex + originalText.length);

      setContent(newContent);
      console.log("[WritePage] -> 内容替换成功, matchPos:", matchIndex);
      return true;
    },
    []
  );

  // AI 控制台切换（打开时默认切换到 AI 标签）
  const handleToggleAIConsole = useCallback(() => {
    setAiConsoleOpen((v) => {
      const next = !v;
      if (next) setRightTab("ai");
      return next;
    });
  }, []);

  // 键盘快捷键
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

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2
          size={24}
          className="animate-spin"
          style={{ color: "var(--color-text-muted)" }}
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="form-error">{error}</p>
      </div>
    );
  }

  const stats = computeStats(content);

  return (
    <div
      onBlur={handleBlur}
      className="h-screen flex flex-col"
      style={{ backgroundColor: "var(--color-bg)" }}
    >
      {/* 工具栏 */}
      {!isZenMode && (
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
          hasSelection={!!selectedText}
          onToggleAIConsole={handleToggleAIConsole}
          aiConsoleOpen={aiConsoleOpen}
        />
      )}

      {/* 全屏模式：仅编辑器 */}
      {isFullscreen ? (
        <div className="flex-1 overflow-auto">
          <MarkdownEditor
            value={content}
            onChange={setContent}
            toolbar={!isZenMode}
            height={isZenMode ? winHeight : winHeight - 40}
            onSelectionChange={handleSelectionChange}
          />
        </div>
      ) : (
        <WritingLayout
          novelId={novelId}
          chapterId={chapterId}
          leftPanel={<StructureTree novelId={novelId} currentChapterId={chapterId} />}
          centerPanel={
            <div className="h-full overflow-auto">
              <MarkdownEditor
                value={content}
                onChange={setContent}
                toolbar={!isZenMode}
                height={winHeight - 40}
                onSelectionChange={handleSelectionChange}
              />
            </div>
          }
          rightPanel={
            <RightPanel
              novelId={novelId}
              chapterId={chapterId}
              selectedText={selectedText}
              selectionStart={selectionStart}
              selectionEnd={selectionEnd}
              chapterContent={content}
              defaultTab={rightTab}
              onTabChange={setRightTab}
              onInsertText={handleInsertText}
              onReplaceSelection={handleReplaceSelection}
            />
          }
        />
      )}
    </div>
  );
}
