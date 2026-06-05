import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { chatCompletion, getAIConfig } from "@/lib/ai";

/** System Prompt 缓存：5 分钟内相同小说无需重新查询数据库 */
const promptCache = new Map<string, { prompt: string; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 分钟

function getCachedPrompt(key: string): string | null {
  const entry = promptCache.get(key);
  if (entry && Date.now() - entry.timestamp < CACHE_TTL) {
    return entry.prompt;
  }
  promptCache.delete(key);
  return null;
}

function setCachedPrompt(key: string, prompt: string) {
  promptCache.set(key, { prompt, timestamp: Date.now() });
}

// POST /api/ai/chat — 通用 AI 对话
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { messages, novelId, chapterId, selectedText, chapterContent } = body;

  // 验证：消息数组不能为空
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json(
      { error: "消息不能为空" },
      { status: 400 }
    );
  }

  // 验证每条消息的格式
  for (const msg of messages) {
    if (!msg.role || !msg.content || !["user", "assistant"].includes(msg.role)) {
      return NextResponse.json(
        { error: "消息格式无效，需要 { role, content }" },
        { status: 400 }
      );
    }
  }

  // 检查 AI 配置
  const config = getAIConfig();
  if (!config.enabled) {
    return NextResponse.json(
      { error: "请先配置 AI API 密钥" },
      { status: 401 }
    );
  }

  try {
    // 构建 System Prompt（注入小说上下文）
    // chapterContent 是编辑器实时内容（可能含未保存草稿），优先于数据库版本
    const cacheKey = `sys_${novelId}_${chapterId || ""}`;
    let systemPrompt = chapterContent ? null : getCachedPrompt(cacheKey);
    if (!systemPrompt) {
      systemPrompt = novelId
        ? await buildSystemPrompt(novelId, chapterId, selectedText, chapterContent)
        : buildMinimalSystemPrompt(selectedText);
      // 只有当没有实时编辑器内容时才缓存（实时内容随时变化）
      if (!chapterContent) {
        setCachedPrompt(cacheKey, systemPrompt);
      }
    }

    const allMessages = [
      { role: "system" as const, content: systemPrompt },
      ...messages,
    ];

    const reply = await chatCompletion(allMessages);

    return NextResponse.json({ reply });
  } catch (error: any) {
    console.error("AI chat failed:", error);
    // 不暴露内部 API 错误细节给前端
    const message = error.message?.includes("AI API error")
      ? "AI 服务暂时不可用，请稍后重试"
      : "AI 请求失败，请检查网络连接和 API 配置";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}

/** 智能截取章节内容：短章节全文，长章节送首尾（用户通常在末尾写作） */
function getChapterContext(content: string): string {
  if (content.length <= 12000) return content;
  const head = content.slice(0, 8000);
  const tail = content.slice(-4000);
  return head + "\n\n...(中间内容省略，如需查看请告知)...\n\n" + tail;
}

/** 从数据库加载小说上下文，构建完整 System Prompt */
async function buildSystemPrompt(
  novelId: number,
  chapterId?: number,
  selectedText?: string,
  editorContent?: string
): Promise<string> {
  // 并行加载所有上下文数据
  const [
    novel,
    chapter,
    characters,
    locations,
    organizations,
    worldSettings,
    relations,
    timelineEvents,
  ] = await Promise.all([
    db.novel.findUnique({ where: { id: novelId }, select: { title: true } }),
    chapterId
      ? db.chapter.findUnique({
          where: { id: chapterId },
          select: { title: true, content: true },
        })
      : Promise.resolve(null),
    db.character.findMany({
      where: { novelId },
      select: { name: true, alignment: true, personalityTags: true },
    }),
    db.location.findMany({ where: { novelId }, select: { name: true, type: true } }),
    db.organization.findMany({ where: { novelId }, select: { name: true, type: true } }),
    db.worldSetting.findMany({ where: { novelId }, select: { name: true } }),
    db.characterRelation.findMany({
      where: { novelId },
      include: {
        characterA: { select: { name: true } },
        characterB: { select: { name: true } },
      },
    }),
    db.timelineEvent.findMany({
      where: { novelId },
      select: { title: true, year: true },
      orderBy: { year: "asc" },
      take: 20,
    }),
  ]);

  // 组装角色详情
  const charLines = characters.map((c) => {
    const parts = [c.name];
    if (c.alignment) parts.push(`阵营:${c.alignment}`);
    if (c.personalityTags) parts.push(`特征:${c.personalityTags}`);
    return `- ${parts.join(" | ")}`;
  });

  // 组装关系
  const relLines = relations.map(
    (r) => `- ${r.characterA.name} → ${r.relationType} → ${r.characterB.name}`
  );

  // 组装事件
  const eventLines = timelineEvents.map(
    (e) => `- ${e.title}${e.year != null ? ` (${e.year}年)` : ""}`
  );

  const parts = [
    `你是一个专业的中文小说写作助手，帮助作者进行创作。`,
    ``,
    `## 当前小说`,
    `《${novel?.title || "未知"}》`,
  ];

  if (chapter) {
    parts.push(``, `## 当前章节`, `《${chapter.title}》`);
    // 优先使用编辑器实时内容（可能含未保存草稿），回退到数据库版本
    const chapterText = editorContent || chapter.content;
    if (chapterText) {
      parts.push(``, `章节全文（⚠ 必须逐字精确复制，不可改写）：`, getChapterContext(chapterText));
    }
  }

  if (charLines.length > 0) {
    parts.push(``, `## 已有角色`, ...charLines);
  }

  if (relLines.length > 0) {
    parts.push(``, `## 角色关系`, ...relLines);
  }

  if (locations.length > 0) {
    const locLines = locations.map((l) => `- ${l.name}${l.type ? ` (${l.type})` : ""}`);
    parts.push(``, `## 已有地点`, ...locLines);
  }

  if (organizations.length > 0) {
    const orgLines = organizations.map((o) => `- ${o.name}${o.type ? ` (${o.type})` : ""}`);
    parts.push(``, `## 已有组织`, ...orgLines);
  }

  if (worldSettings.length > 0) {
    const wsLines = worldSettings.map((w) => `- ${w.name}`);
    parts.push(``, `## 世界观设定`, ...wsLines);
  }

  if (eventLines.length > 0) {
    parts.push(``, `## 时间线事件`, ...eventLines);
  }

  // 用户选中文字时告知 AI（可选辅助，AI 主要依赖全文定位）
  if (selectedText) {
    parts.push(
      ``,
      `## 用户选中了以下文字（辅助定位参考）`,
      `\`\`\``,
      selectedText,
      `\`\`\``
    );
  }

  parts.push(
    ``,
    `## 回答要求`,
    `1. 保持与已有设定一致，不随意修改角色的阵营或关系`,
    `2. 用中文回复，语言生动但不啰嗦`,
    `3. 回复长度适中，除非用户明确要求，否则不要超过 500 字`,
    ``,
    `## 编辑操作（核心能力）`,
    `你拥有章节的完整文本。当用户要求修改、删除、润色、扩写、缩写等操作时：`,
    `1. **在章节中找到用户要修改的那段原文**（你可以看到全文，直接定位）`,
    `2. **严格使用下方的操作标记格式**，将原文和新文一起返回`,
    `3. 系统会在编辑器中用 indexOf() 搜索原文并替换，用户只需确认`,
    ``,
    `⚠️ **格式是强制的**：没有【原文】标记，系统无法定位文字！`,
    `⚠️ 【原文】必须从上方"章节全文"中 **Ctrl+C Ctrl+V 式逐字复制**，一个标点都不能改！`,
    `⚠️ 系统用 indexOf() 做精确字符串匹配，任何细微差异都会导致定位失败！`,
    `⚠️ **禁止**改写、精简、总结原文——那是人类做的事，机器做不了模糊匹配！`,
    ``,
    `## 操作标记格式（严格按此格式输出，不可省略任何部分）`,
    `在回复的**第一行**加上操作标记，紧接着用【原文】/【替换为】/【说明】分隔：`,
    ``,
    `### [操作：替换] — 修改一段文字`,
    `[操作：替换]`,
    `【原文】`,
    `（从章节中找到的原文，必须逐字精确）`,
    `【替换为】`,
    `（修改后的新文本）`,
    `【说明】`,
    `（一句话说明做了什么修改）`,
    ``,
    `### [操作：删除] — 删除一段文字（⚠️ 必须包含【原文】）`,
    `[操作：删除]`,
    `【原文】`,
    `（从章节中找到的要删除的文字，必须逐字精确）`,
    `【说明】`,
    `（一句话说明删除了什么）`,
    ``,
    `❌ 错误示例（缺少【原文】，系统无法定位）：`,
    `[操作：删除]`,
    `已为您删除第一段内容。`,
    ``,
    `✅ 正确示例：`,
    `[操作：删除]`,
    `【原文】`,
    `夜色如墨，星光暗淡，偶尔有微风吹过树梢发出沙沙的声响。`,
    `【说明】`,
    `已删除开头约30字的环境描写。`,
    ``,
    `### [操作：插入] — 新增一段文字`,
    `[操作：插入]`,
    `【替换为】`,
    `（要插入的新文本）`,
    `【说明】`,
    `（一句话说明插入位置建议）`,
    ``,
    `## 重要规则`,
    `- 【原文】是强制字段，替换和删除操作**必须**包含`,
    `- 如果你不确定用户要改哪段文字，先问用户，不要编造【原文】`,
    `- 纯聊天/建议/回答问题 → 不要加任何操作标记`,
    `- 标记 [操作：xxx] 必须独占第一行`
  );

  return parts.join("\n");
}

/** 最简 System Prompt（无小说上下文时使用） */
function buildMinimalSystemPrompt(selectedText?: string): string {
  const parts = [
    `你是一个专业的中文小说写作助手，帮助作者进行创作。`,
    `用中文回复，语言生动但不啰嗦。`,
    ``,
    `## 编辑操作说明`,
    `当需要修改文本时，使用操作标记+分隔符格式：`,
    `[操作：替换] → 【原文】→ 【替换为】→ 【说明】`,
    `[操作：删除] → 【原文】→ 【说明】`,
    `[操作：插入] → 【替换为】→ 【说明】`,
    `纯聊天/建议不要加标记。`,
  ];

  if (selectedText) {
    parts.push(``, `## 用户选中文字（参考）`, "```", selectedText, "```");
  }

  return parts.join("\n");
}
