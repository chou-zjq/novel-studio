"use client";

import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { Sparkles, Send, Loader2, AlertCircle, Copy, Replace, Plus, X, Eye, Check, Trash2 } from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface AIConsoleProps {
  novelId: number;
  chapterId?: number;
  selectedText?: string;
  selectionStart?: number;
  selectionEnd?: number;
  /** 编辑器当前内容（实时，非数据库版本）— 发送给 AI 用于精确定位 */
  chapterContent?: string;
  onInsertText?: (text: string) => void;
  /**
   * 内容驱动的文本替换
   * @param newText 新文本（空字符串表示删除）
   * @param originalText AI 定位到的原文（用来在编辑器中搜索定位）
   * @returns true 表示成功定位并替换，false 表示未找到匹配原文
   */
  onReplaceSelection?: (newText: string, originalText: string) => boolean;
}

let msgCounter = 0;
function nextId() {
  return `msg_${Date.now()}_${++msgCounter}`;
}

// 操作标记：AI 回复第一行可能是 [操作：替换] / [操作：删除] / [操作：插入]
// 新协议（内容驱动）：AI 用 【原文】/【替换为】/【说明】 分隔符标注要操作的文本
type EditAction = "replace" | "delete" | "insert";
interface ParsedMessage {
  displayContent: string;   // 聊天中显示的内容（去掉分隔符区域）
  action: EditAction | null;
  actionContent: string;    // 用于插入模式：要插入的新文本
  originalText: string;     // AI 定位到的原文（替换/删除时使用）
  replacementText: string;  // 替换后的新文本（替换时使用）
  description: string;      // AI 的操作说明
}

/** 清理 AI 回复中常见的废话前缀 */
function cleanEditContent(text: string): string {
  return text
    .replace(/^(好的|没问题|当然可以|明白了|以下是|如下是)[，。！,\s]*/i, "")
    .replace(/^(已经|已为您|为您|帮您|我来|让我)[^。！\n]*?[。！，]\s*/i, "")
    .replace(/^(这是|下面是)[^。！\n]*?[：:]\s*/i, "")
    .replace(/^\s*[-*—]{1,3}\s*/gm, "")
    .trim();
}

/**
 * 解析 AI 回复中的操作标记和内容分隔符
 *
 * 新协议格式（内容驱动，不依赖选区）：
 *   [操作：替换]
 *   【原文】
 *   他推开门走进房间。
 *   【替换为】
 *   他缓缓推开房门，迈步走进昏暗的房间。
 *   【说明】
 *   已将动作描写扩展，增加环境氛围。
 *
 * 旧协议（选区驱动，兼容）：
 *   [操作：替换]
 *   直接是替换后的文本内容...
 */
function parseMessage(content: string): ParsedMessage {
  const lines = content.split("\n");
  const firstLine = lines[0].trim();

  const actionPatterns: { prefix: string; action: EditAction }[] = [
    { prefix: "[操作：替换]", action: "replace" },
    { prefix: "[操作：删除]", action: "delete" },
    { prefix: "[操作：插入]", action: "insert" },
  ];

  let detectedAction: EditAction | null = null;
  for (const { prefix, action } of actionPatterns) {
    if (firstLine.startsWith(prefix)) {
      detectedAction = action;
      break;
    }
  }

  if (!detectedAction) {
    console.log("[AIConsole] 未检测到操作标记，firstLine:", firstLine.slice(0, 80));
    return { displayContent: content, action: null, actionContent: "", originalText: "", replacementText: "", description: "" };
  }

  // 去掉第一行操作标记后的剩余内容
  const rest = lines.slice(1).join("\n");

  // 尝试解析新协议分隔符
  const originalMatch = rest.match(/【原文】\s*\n([\s\S]*?)(?=\n【替换为】|\n【说明】|\n*$)/);
  const replacementMatch = rest.match(/【替换为】\s*\n([\s\S]*?)(?=\n【说明】|\n*$)/);
  const descMatch = rest.match(/【说明】\s*\n([\s\S]*?)$/);

  let originalText = (originalMatch?.[1] || "").trim();
  let replacementText = (replacementMatch?.[1] || "").trim();
  const description = (descMatch?.[1] || "").trim();

  // 🔧 降级提取：AI 没用【原文】分隔符时，尝试从 Markdown 代码块或引号中提取
  if (!originalText && (detectedAction === "delete" || detectedAction === "replace")) {
    // 尝试从 ``` 代码块中提取（AI 常把原文放在代码块里）
    const codeBlockMatch = rest.match(/```[\s\S]*?\n([\s\S]*?)```/);
    if (codeBlockMatch?.[1]) {
      originalText = codeBlockMatch[1].trim();
      console.log("[AIConsole] 降级提取：从代码块获取原文", { len: originalText.length });
    }
    // 尝试从 "原文：" 或 "原文如下：" 后面提取
    if (!originalText) {
      const quoteMatch = rest.match(/(?:原文|原文如下|原文本|选中文字)[：:]\s*\n?([\s\S]*?)(?=\n\n|$)/);
      if (quoteMatch?.[1]) {
        originalText = quoteMatch[1].trim();
        console.log("[AIConsole] 降级提取：从 原文: 后获取", { len: originalText.length });
      }
    }
    // 尝试从 > 引用块中提取
    if (!originalText) {
      const blockquoteLines = rest.match(/>\s*(.+)/g);
      if (blockquoteLines && blockquoteLines.length >= 1) {
        originalText = blockquoteLines.map(l => l.replace(/^>\s*/, "")).join("\n").trim();
        console.log("[AIConsole] 降级提取：从引用块获取原文", { len: originalText.length });
      }
    }
  }

  // 对于替换操作，同样降级提取替换文本
  if (!replacementText && detectedAction === "replace") {
    const newTextMatch = rest.match(/(?:替换为|新文|修改为|改为)[：:]\s*\n?([\s\S]*?)(?=\n\n|$)/);
    if (newTextMatch?.[1]) {
      replacementText = newTextMatch[1].trim();
      console.log("[AIConsole] 降级提取: 从替换为后获取新文", { len: replacementText.length });
    }
  }

  // 构建聊天显示内容（隐藏分隔符区域，只显示摘要）
  let displayContent: string;
  if (originalMatch || replacementMatch || descMatch) {
    // 新协议：生成简洁的聊天显示
    const parts: string[] = [];
    if (description) parts.push(description);
    else if (detectedAction === "delete") parts.push(`已定位到要删除的文字（${originalText.length}字）`);
    else if (detectedAction === "replace") parts.push(`已定位到原文（${originalText.length}字），生成替换文本（${replacementText.length}字）`);
    else if (detectedAction === "insert") parts.push(`已生成插入内容（${replacementText.length}字）`);
    displayContent = parts.join("\n\n") || rest;
  } else {
    // 旧协议或纯文本：直接显示
    displayContent = rest.trim() || content;
  }

  console.log(`[AIConsole] 解析操作标记: ${detectedAction}`, {
    originalLen: originalText.length,
    originalHead: originalText.slice(0, 80),
    replacementLen: replacementText.length,
    replacementHead: replacementText.slice(0, 80),
    hasOriginal: !!originalText,
    hasReplacement: !!replacementText,
    desc: description.slice(0, 50),
  });

  return {
    displayContent,
    action: detectedAction,
    actionContent: replacementText || rest.trim(), // 兼容旧协议
    originalText,
    replacementText,
    description,
  };
}

// 快捷操作预设 — 每个按钮的标签和发送内容
// 注意：由于 AI 可以看到全文，即使不选中文字也能定位文本
// 选中文字只是给 AI 提供更精确的定位提示
const QUICK_ACTIONS: { label: string; template: string; needsSelection?: boolean }[] = [
  {
    label: "润色文字",
    template: "请润色以下文字，使其更加流畅优美：\n\n{{selected}}",
    needsSelection: true,
  },
  {
    label: "情节建议",
    template: "请为当前章节的情节发展提供3个具体建议，考虑已有的角色关系和世界观设定。",
  },
  {
    label: "改写段落",
    template: "请改写以下文字，改变表达方式但保持原意，让文字更有张力：\n\n{{selected}}",
    needsSelection: true,
  },
  {
    label: "查找角色",
    template: "请列出当前章节中出现的所有角色，并简要说明他们在本章中的作用。",
  },
  {
    label: "删除文字",
    template: "请在章节中定位并删除以下文字：\n\n{{selected}}",
  },
  {
    label: "扩写段落",
    template: "请扩写以下文字，增加细节描写和氛围渲染，使内容更丰富：\n\n{{selected}}",
    needsSelection: true,
  },
  {
    label: "缩写段落",
    template: "请精简以下文字，保留核心信息，删除冗余表达：\n\n{{selected}}",
    needsSelection: true,
  },
];

export default function AIConsole({
  novelId,
  chapterId,
  selectedText,
  selectionStart = 0,
  selectionEnd = 0,
  chapterContent,
  onInsertText,
  onReplaceSelection,
}: AIConsoleProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const storageKey = chapterId ? `ai-chat-${novelId}-${chapterId}` : `ai-chat-${novelId}`;

  // 初始化：从 localStorage 恢复聊天历史
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed.slice(-20)); // 最多恢复 20 条
        }
      }
    } catch {}
  }, [storageKey]);

  // 持久化：消息变化时自动保存到 localStorage
  useEffect(() => {
    if (messages.length > 0) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(messages));
      } catch {}
    }
  }, [messages, storageKey]);

  // 编辑预览弹窗状态（内容驱动：存储 AI 找到的原文和替换文）
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewAction, setPreviewAction] = useState<EditAction>("insert");
  const [previewOriginalText, setPreviewOriginalText] = useState("");
  const [previewReplacementText, setPreviewReplacementText] = useState("");
  const [previewDescription, setPreviewDescription] = useState("");

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, error]);

  // 发送消息
  async function doSend(text: string) {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: nextId(),
      role: "user",
      content: text.trim(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    setError("");

    // 构建发送给 API 的消息列表（取最近 10 条）
    const recentMessages = [...messages.slice(-9), userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: recentMessages,
          novelId,
          chapterId,
          selectedText: selectedText || "",
          chapterContent: chapterContent || "",
        }),
      });

      const data = await res.json();
      if (data.reply) {
        setMessages((prev) => [
          ...prev,
          { id: nextId(), role: "assistant", content: data.reply },
        ]);
      } else {
        setError(data.error || "请求失败");
      }
    } catch {
      setError("网络请求失败，请重试");
    } finally {
      setLoading(false);
    }
  }

  // 快捷操作
  function handleQuickAction(template: string, needsSelection?: boolean) {
    let text = template;
    if (template.includes("{{selected}}")) {
      if (selectedText) {
        text = template.replace("{{selected}}", selectedText);
      } else {
        // 没有选中文字时：对于需要选中的模板，改为通用提示
        text = template.replace("{{selected}}", "（请用户明确指定要操作的内容）");
      }
    }
    doSend(text);
  }

  // 回车发送（Shift+Enter 换行）
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      doSend(input);
    }
  }

  // 复制到剪贴板
  async function handleCopy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // fallback: 静默失败
    }
  }

  // 打开编辑预览弹窗（内容驱动：传入 AI 定位到的原文和替换文）
  function handleOpenPreview(
    originalText: string,
    replacementText: string,
    action: EditAction,
    description: string
  ) {
    setPreviewOriginalText(originalText);
    setPreviewReplacementText(replacementText);
    setPreviewAction(action);
    setPreviewDescription(description);
    setPreviewOpen(true);
  }

  // 操作结果反馈
  const [actionFeedback, setActionFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // 确认应用编辑（内容驱动：用原文搜索定位，不依赖选区）
  function handleConfirmPreview() {
    console.log("[AIConsole] handleConfirmPreview", {
      previewAction,
      originalLen: previewOriginalText.length,
      replacementLen: previewReplacementText.length,
      hasOnInsert: !!onInsertText,
      hasOnReplace: !!onReplaceSelection,
    });

    setPreviewOpen(false);

    if (previewAction === "insert" && onInsertText) {
      onInsertText(cleanEditContent(previewReplacementText));
      console.log("[AIConsole] → 执行插入");
      setActionFeedback({ type: "success", text: "已插入" });
      setTimeout(() => setActionFeedback(null), 2000);
    } else if ((previewAction === "replace" || previewAction === "delete") && onReplaceSelection) {
      // 内容驱动：传入 AI 定位到的原文和替换文，由父组件搜索替换
      const newText = previewAction === "delete" ? "" : cleanEditContent(previewReplacementText);
      const success = onReplaceSelection(newText, previewOriginalText);
      console.log("[AIConsole] → 内容替换结果:", success);

      if (success) {
        setActionFeedback({ type: "success", text: previewAction === "delete" ? "已删除" : "已替换" });
      } else {
        const preview = previewOriginalText.slice(0, 40);
        setActionFeedback({
          type: "error",
          text: `未在章节中找到匹配原文。AI 返回的原文片段: "${preview}..." — 请尝试选中要操作的文字后再试。`
        });
      }
      setTimeout(() => setActionFeedback(null), 3000);
    } else {
      console.log("[AIConsole] → 未匹配任何操作！", { previewAction });
    }
    setPreviewOriginalText("");
    setPreviewReplacementText("");
    setPreviewDescription("");
  }

  const hasSelectedText = !!selectedText?.trim();

  return (
    <div
      className="h-full flex flex-col relative"
      style={{ backgroundColor: "var(--color-bg-secondary)" }}
    >
      {/* 快捷操作栏 */}
      <div
        className="px-2 py-2 border-b flex flex-wrap gap-1"
        style={{ borderColor: "var(--color-border)" }}
      >
        {QUICK_ACTIONS.filter((a) => !a.needsSelection || hasSelectedText).map(
          (action) => (
            <button
              key={action.label}
              onClick={() =>
                handleQuickAction(action.template, action.needsSelection)
              }
              disabled={loading}
              className="inline-flex items-center gap-0.5 px-2 py-1 rounded text-xs font-medium transition-colors disabled:opacity-40"
              style={{
                color: "var(--color-accent)",
                backgroundColor: "var(--color-accent-light)",
              }}
            >
              <Sparkles size={11} />
              {action.label}
            </button>
          )
        )}
      </div>

      {/* 选中文字提示 */}
      {hasSelectedText && (
        <div
          className="px-2.5 py-1 text-xs border-b"
          style={{
            color: "var(--color-text-muted)",
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-bg)",
          }}
        >
          已选中 {selectedText?.length ?? 0} 字
        </div>
      )}

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-2.5">
        {/* 空状态 */}
        {messages.length === 0 && !loading && !error && (
          <div className="text-center py-8 px-3">
            <Sparkles
              size={28}
              className="mx-auto mb-2"
              style={{ color: "var(--color-text-muted)", opacity: 0.3 }}
            />
            <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
              AI 助手可以帮你润色文字、提供情节建议、修改段落等。试试上方的快捷操作或直接输入问题。
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <ChatBubble
            key={msg.id}
            message={msg}
            onPreview={handleOpenPreview}
            onCopy={handleCopy}
          />
        ))}

        {/* 加载态 */}
        {loading && (
          <div className="flex items-start gap-2">
            <div
              className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center"
              style={{
                backgroundColor: "var(--color-accent-light)",
                color: "var(--color-accent)",
              }}
            >
              <Sparkles size={11} />
            </div>
            <div
              className="px-2.5 py-2 rounded-lg text-xs"
              style={{
                backgroundColor: "var(--color-bg)",
                color: "var(--color-text-muted)",
              }}
            >
              <Loader2 size={12} className="inline animate-spin mr-1" />
              AI 正在思考...
            </div>
          </div>
        )}

        {/* 错误态 */}
        {error && (
          <div
            className="flex items-start gap-2 px-2.5 py-2 rounded-lg text-xs"
            style={{
              backgroundColor: "rgba(239, 68, 68, 0.08)",
              color: "var(--color-danger, #ef4444)",
            }}
          >
            <AlertCircle size={12} className="shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p>{error}</p>
              <button
                onClick={() => doSend("请重试")}
                className="underline mt-1"
              >
                重试
              </button>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />

        {/* 操作反馈提示 */}
        {actionFeedback && (
          <div
            className={`mx-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-opacity ${
              actionFeedback.type === "success" ? "" : ""
            }`}
            style={{
              color: actionFeedback.type === "success" ? "#10b981" : "var(--color-danger, #ef4444)",
              backgroundColor: actionFeedback.type === "success" ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)",
            }}
          >
            {actionFeedback.type === "success" ? "✅ " : "⚠️ "}
            {actionFeedback.text}
          </div>
        )}
      </div>

      {/* 输入区域 */}
      <div
        className="shrink-0 p-2 border-t"
        style={{ borderColor: "var(--color-border)" }}
      >
        <div className="flex gap-1.5">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入问题..."
            disabled={loading}
            rows={2}
            className="flex-1 resize-none rounded-lg px-2.5 py-1.5 text-xs outline-none transition-colors disabled:opacity-40"
            style={{
              backgroundColor: "var(--color-bg)",
              color: "var(--color-text-primary)",
              border: `1px solid var(--color-border)`,
            }}
          />
          <button
            onClick={() => doSend(input)}
            disabled={loading || !input.trim()}
            className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors disabled:opacity-30"
            style={{
              backgroundColor: "var(--color-accent)",
              color: "#fff",
            }}
          >
            <Send size={13} />
          </button>
        </div>
      </div>

      {/* 编辑预览弹窗（内容驱动：对比原文 vs 替换文） */}
      {previewOpen && (
        <EditPreviewDialog
          action={previewAction}
          originalText={previewOriginalText}
          replacementText={previewReplacementText}
          description={previewDescription}
          onConfirm={handleConfirmPreview}
          onClose={() => {
            setPreviewOpen(false);
            setPreviewOriginalText("");
            setPreviewReplacementText("");
            setPreviewDescription("");
          }}
        />
      )}
    </div>
  );
}

/** 编辑预览弹窗 — AI 定位原文 vs 新文对比，用户确认/取消 */
function EditPreviewDialog({
  action,
  originalText,
  replacementText,
  description,
  onConfirm,
  onClose,
}: {
  action: EditAction;
  originalText: string;
  replacementText: string;
  description: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const isReplace = action === "replace";
  const isDelete = action === "delete";
  const isInsert = action === "insert";

  const truncatedOriginal = originalText.length > 300 ? originalText.slice(0, 300) + "..." : originalText;
  const truncatedReplacement = replacementText.length > 500 ? replacementText.slice(0, 500) + "..." : replacementText;

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={onClose}
    >
      <div
        className="mx-2 rounded-xl shadow-xl max-h-[85%] flex flex-col"
        style={{ backgroundColor: "var(--color-bg)", border: "1px solid var(--color-border)", maxWidth: "min(340px, calc(100vw - 16px))", width: "100%" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 标题栏 */}
        <div className="flex items-center gap-2 px-3 py-2 border-b shrink-0" style={{ borderColor: "var(--color-border)" }}>
          <Eye size={14} style={{ color: isDelete ? "var(--color-danger, #ef4444)" : "var(--color-accent)" }} />
          <span className="text-xs font-medium" style={{ color: "var(--color-text-primary)" }}>
            {isDelete ? "确认删除" : isReplace ? "确认替换" : "确认插入"}
          </span>
          <span className="text-[11px] px-1.5 py-0.5 rounded" style={{
            color: isDelete ? "var(--color-danger, #ef4444)" : "var(--color-accent)",
            backgroundColor: isDelete ? "rgba(239, 68, 68, 0.1)" : "var(--color-accent-light)",
          }}>
            {isDelete ? "AI 定位删除" : isReplace ? "AI 定位替换" : "插入到文末"}
          </span>
          <div className="flex-1" />
          <button onClick={onClose} className="p-0.5 rounded hover:bg-[var(--color-border)] transition-colors" style={{ color: "var(--color-text-muted)" }}>
            <X size={14} />
          </button>
        </div>

        {/* 预览内容 */}
        <div className="overflow-y-auto px-3 py-2 space-y-2 text-xs flex-1">
          {/* AI 说明 */}
          {description && (
            <p className="text-[11px]" style={{ color: "var(--color-text-muted)" }}>
              {description}
            </p>
          )}

          {/* 原文（AI 定位到的） */}
          {(isReplace || isDelete) && originalText && (
            <div>
              <div className="text-[11px] font-medium mb-1" style={{ color: isDelete ? "var(--color-danger, #ef4444)" : "var(--color-text-muted)" }}>
                {isDelete ? "🔴 AI 定位到以下文字（将删除）" : "🔴 AI 定位到的原文（将被替换）"}
              </div>
              <div className="rounded-lg px-2 py-1.5 whitespace-pre-wrap leading-relaxed text-[11px]" style={{
                backgroundColor: "rgba(239, 68, 68, 0.08)", border: "1px solid rgba(239, 68, 68, 0.15)", color: "var(--color-text-primary)",
              }}>
                {truncatedOriginal}
              </div>
            </div>
          )}

          {/* 替换文 / 插入文 */}
          {!isDelete && replacementText && (
            <div>
              <div className="text-[11px] font-medium mb-1" style={{ color: "var(--color-accent)" }}>
                {isReplace ? "🟢 替换为" : "🟢 将插入以下内容"}
              </div>
              <div className="rounded-lg px-2 py-1.5 whitespace-pre-wrap leading-relaxed text-[11px]" style={{
                backgroundColor: "rgba(16, 185, 129, 0.06)", border: "1px solid rgba(16, 185, 129, 0.15)", color: "var(--color-text-primary)",
              }}>
                {truncatedReplacement}
              </div>
            </div>
          )}

          {/* 删除警告 */}
          {isDelete && (
            <p className="text-[11px]" style={{ color: "var(--color-danger, #ef4444)" }}>
              ⚠ 将在章节中搜索并删除以上文字。此操作不可撤销。
            </p>
          )}

          {/* 插入模式（无原文） */}
          {isInsert && !originalText && (
            <p className="text-[11px]" style={{ color: "var(--color-text-muted)" }}>
              内容将插入到编辑器光标位置或文末。
            </p>
          )}
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-2 px-3 py-2 border-t shrink-0" style={{ borderColor: "var(--color-border)" }}>
          <button onClick={onClose} className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors" style={{
            color: "var(--color-text-secondary)", border: "1px solid var(--color-border)",
          }}>
            取消
          </button>
          <button onClick={onConfirm} className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors inline-flex items-center justify-center gap-1" style={{
            backgroundColor: isDelete ? "var(--color-danger, #ef4444)" : "var(--color-accent)", color: "#fff",
          }}>
            <Check size={13} />
            确认{isDelete ? "删除" : isReplace ? "替换" : "插入"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** 单条消息气泡 */
function ChatBubble({
  message,
  onPreview,
  onCopy,
}: {
  message: ChatMessage;
  onPreview?: (originalText: string, replacementText: string, action: EditAction, description: string) => void;
  onCopy: (text: string) => void;
}) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  // 解析 AI 消息中的操作标记
  const parsed = isUser ? null : parseMessage(message.content);
  const displayContent = parsed ? parsed.displayContent : message.content;
  const aiAction = parsed?.action;

  // 确认按钮的样式和文案
  const actionConfig: Record<EditAction, { icon: React.ElementType; label: string; danger?: boolean }> = {
    replace: { icon: Replace, label: "确认替换" },
    delete: { icon: Trash2, label: "确认删除", danger: true },
    insert: { icon: Plus, label: "确认插入" },
  };

  // 检查 AI 是否提供了原文定位（内容驱动模式）
  const hasOriginalText = !!(parsed?.originalText);

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[90%] rounded-lg px-2.5 py-1.5 text-xs leading-relaxed`}
        style={
          isUser
            ? {
                backgroundColor: "var(--color-accent)",
                color: "#fff",
              }
            : {
                backgroundColor: "var(--color-bg)",
                color: "var(--color-text-primary)",
                border: "1px solid var(--color-border)",
              }
        }
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{displayContent}</p>
        ) : (
          <div className="prose-compact">
            <ReactMarkdown
              components={{
                h1: ({ children }) => (
                  <p className="text-sm font-bold mt-2 mb-1">{children}</p>
                ),
                h2: ({ children }) => (
                  <p className="text-xs font-bold mt-2 mb-1">{children}</p>
                ),
                h3: ({ children }) => (
                  <p className="text-xs font-semibold mt-1.5 mb-0.5">{children}</p>
                ),
                p: ({ children }) => (
                  <p className="mb-1.5">{children}</p>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc pl-3 mb-1.5 space-y-0.5">{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal pl-3 mb-1.5 space-y-0.5">{children}</ol>
                ),
                li: ({ children }) => <li>{children}</li>,
                code: ({ children, className }) =>
                  className ? (
                    <code className="block bg-black/10 dark:bg-white/10 rounded px-1.5 py-1 text-[11px] my-1 overflow-x-auto whitespace-pre-wrap">
                      {children}
                    </code>
                  ) : (
                    <code className="rounded px-1 py-0.5 text-[11px]" style={{ backgroundColor: "var(--color-border)" }}>
                      {children}
                    </code>
                  ),
                blockquote: ({ children }) => (
                  <blockquote className="border-l-2 pl-2 my-1.5 italic text-[11px]" style={{ borderColor: "var(--color-accent)", color: "var(--color-text-muted" }}>
                    {children}
                  </blockquote>
                ),
                em: ({ children }) => <em>{children}</em>,
                strong: ({ children }) => (
                  <strong style={{ color: "var(--color-accent)" }}>{children}</strong>
                ),
                hr: () => (
                  <hr className="my-2" style={{ borderColor: "var(--color-border)" }} />
                ),
              }}
            >
              {displayContent}
            </ReactMarkdown>
          </div>
        )}

        {/* AI 消息的操作按钮 */}
        {!isUser && (
          <div className="flex gap-1 mt-1.5 pt-1 border-t border-[var(--color-border)] flex-wrap">
            <ActionBtn
              icon={<Copy size={10} />}
              label={copied ? "已复制" : "复制"}
              onClick={() => {
                onCopy(message.content);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
            />
            {onPreview && aiAction && (() => {
              // 替换/删除操作：AI 必须提供原文才能定位
              const needsOriginal = aiAction === "replace" || aiAction === "delete";
              if (needsOriginal && !hasOriginalText) {
                return (
                  <span
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[11px]"
                    style={{ color: "var(--color-warning, #f59e0b)", backgroundColor: "rgba(245, 158, 11, 0.1)" }}
                  >
                    <AlertCircle size={10} />
                    AI 未定位到原文
                  </span>
                );
              }
              const cfg = actionConfig[aiAction];
              const Icon = cfg.icon;
              return (
                <ActionBtn
                  icon={<Icon size={10} />}
                  label={cfg.label}
                  danger={cfg.danger}
                  onClick={() =>
                    onPreview(
                      parsed!.originalText,
                      parsed!.replacementText,
                      aiAction,
                      parsed!.description
                    )
                  }
                />
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}

/** 操作小按钮 */
function ActionBtn({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[11px] transition-colors hover:opacity-80"
      style={{
        color: danger ? "var(--color-danger, #ef4444)" : "var(--color-text-muted)",
        backgroundColor: danger
          ? "rgba(239, 68, 68, 0.1)"
          : "var(--color-bg-secondary)",
        border: danger ? "1px solid rgba(239, 68, 68, 0.2)" : "none",
      }}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
