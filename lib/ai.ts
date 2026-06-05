/**
 * AI API 配置 — OpenAI 兼容接口（deepseek / agnes-ai / openai 等）
 *
 * 优先级：环境变量 > data/settings.json > 默认值
 *
 * Provider 预设仅用于 UI 自动填充，实际调用只看 baseUrl + model。
 */

import fs from "fs";
import path from "path";

const SETTINGS_FILE = path.join(process.cwd(), "data", "settings.json");

/** 从 settings.json 读取全量配置 */
function getSavedSettings(): Record<string, any> {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      return JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf-8"));
    }
  } catch {}
  return {};
}

export interface AIConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
  enabled: boolean;
}

/**
 * 获取当前活跃 Provider 的 AI 配置（每次调用重新读取）
 *
 * 优先级：process.env > providers[active] > 旧格式顶层字段 > 默认值
 *
 * settings.json 格式（新版）：
 * { "AI_PROVIDER": "deepseek", "providers": { "deepseek": { key, base, model }, ... } }
 *
 * 兼容旧版：
 * { "AI_API_KEY": "...", "AI_API_BASE": "...", "AI_MODEL": "..." }
 */
export function getAIConfig(): AIConfig {
  const settings = getSavedSettings();
  const active = settings.AI_PROVIDER || "deepseek";
  const provider = settings.providers?.[active] || {};

  // per-provider 配置 > env 覆盖 > 旧格式顶层 > 默认值
  const apiKey = provider.key || process.env.AI_API_KEY || settings.AI_API_KEY || "";
  const baseUrl = provider.base || process.env.AI_API_BASE || settings.AI_API_BASE || "https://api.deepseek.com/v1";
  const model = provider.model || process.env.AI_MODEL || settings.AI_MODEL || "deepseek-chat";

  return {
    apiKey,
    baseUrl,
    model,
    enabled: apiKey.length > 0,
  };
}

/**
 * 分析章节正文，提取实体信息
 */
export async function analyzeChapterContent(
  content: string,
  chapterTitle: string,
  context: {
    knownCharacters: { name: string; id: number; alignment?: string | null; personalityTags?: string | null }[];
    knownLocations: { name: string; id: number }[];
    knownOrganizations: { name: string; id: number }[];
    knownWorldSettings: { name: string; id: number }[];
    knownRelations: { from: string; to: string; type: string }[];
    previousEvents: { title: string; year: number | null }[];
  }
): Promise<AnalysisResult> {
  const config = getAIConfig();
  if (!config.enabled) {
    throw new Error("AI_API_KEY 未配置");
  }

  const systemPrompt = buildSystemPrompt(context);
  const userMessage = `章节标题：${chapterTitle}\n\n正文内容：\n${content.slice(0, 8000)}`;

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`AI API error (${response.status}): ${err}`);
  }

  const data = await response.json();
  const result = JSON.parse(data.choices[0].message.content);

  // 校验返回格式
  return validateAnalysisResult(result);
}

function buildSystemPrompt(context: AnalysisContext): string {
  const charDetails = context.knownCharacters
    .map((c) => {
      const parts = [c.name];
      if (c.alignment) parts.push(`阵营:${c.alignment}`);
      if (c.personalityTags) parts.push(`特征:${c.personalityTags}`);
      return parts.join(" ");
    })
    .join("\n  ");

  const relDetails = context.knownRelations
    .map((r) => `${r.from} → ${r.type} → ${r.to}`)
    .join("\n  ");

  const eventDetails = context.previousEvents
    .filter((e) => e.year != null)
    .map((e) => `${e.title} (${e.year}年)`)
    .join("\n  ");

  return `你是一个小说分析助手。分析章节正文，提取实体信息，检测设定冲突。

## 已有角色（含属性）
  ${charDetails || "无"}

## 已有关系
  ${relDetails || "无"}

## 已有事件（时间线）
  ${eventDetails || "无"}

## 已有地点：${context.knownLocations.map((l) => l.name).join("、") || "无"}
## 已有组织：${context.knownOrganizations.map((o) => o.name).join("、") || "无"}

## 提取规则
1. 只提取正文中明确出现的信息，不推断编造
2. 每个识别项必须附带原文证据（evidence）
3. 关系类型用中文：朋友、恋人、暗恋、敌人、家人、师徒、同事、其他
4. 新角色需标注 features（外貌/性格/能力）和 suggested_alignment

## ⚠️ 冲突检测规则（重点）
逐条检查以下类型的设定矛盾：
- AGE: 角色年龄与已有设定不一致（如：前文18岁，现在变成25岁）
- ALIGNMENT: 角色阵营与已有设定矛盾（如：前文是正义阵营，现在作恶）
- RELATION: 人物关系与已有设定矛盾（如：前文是敌人，现在突然是朋友）
- EVENT: 时间线事件矛盾（如：角色出生于300年，却在298年的事件中出现）
- WORLD: 世界观设定矛盾（如：前文说魔法已失传，现在人人会魔法）

对于每项冲突，必须同时引用新章节证据（evidence）和已有设定作为依据。

## 输出格式（严格 JSON）
{
  "new_characters": [{ "name": "角色名", "evidence": "证据", "features": [], "suggested_alignment": "阵营" }],
  "new_relationships": [{ "from": "角色A", "to": "角色B", "type": "关系类型", "evidence": "证据" }],
  "character_features": [{ "character": "已有角色名", "feature": "新特征", "evidence": "证据" }],
  "new_locations": [{ "name": "地点名", "evidence": "证据", "type": "城市/建筑/自然/领域" }],
  "new_organizations": [{ "name": "组织名", "evidence": "证据", "type": "势力/王国/公会/家族" }],
  "new_events": [{ "title": "事件标题", "year": 年份数字或null, "month": 月份数字或null, "evidence": "证据" }],
  "world_setting_refs": [{ "name": "设定名", "evidence": "证据" }],
  "conflicts": [{ "type": "AGE|ALIGNMENT|RELATION|EVENT|WORLD", "description": "具体冲突描述", "evidence": "新章节证据", "existing": "已有设定依据" }]
}`;
}

// 分析上下文类型
interface AnalysisContext {
  knownCharacters: { name: string; id: number; alignment?: string | null; personalityTags?: string | null }[];
  knownLocations: { name: string; id: number }[];
  knownOrganizations: { name: string; id: number }[];
  knownWorldSettings: { name: string; id: number }[];
  knownRelations: { from: string; to: string; type: string }[];
  previousEvents: { title: string; year: number | null }[];
}

export interface AnalysisResult {
  new_characters: { name: string; evidence: string; features?: string[]; suggested_alignment?: string }[];
  new_relationships: { from: string; to: string; type: string; evidence: string }[];
  character_features: { character: string; feature: string; evidence: string }[];
  new_locations: { name: string; evidence: string; type?: string }[];
  new_organizations: { name: string; evidence: string; type?: string }[];
  new_events: { title: string; year?: number | null; month?: number | null; evidence: string }[];
  world_setting_refs: { name: string; evidence: string }[];
  conflicts: { type: string; description: string; evidence: string; existing?: string }[];
  _meta?: { model: string; tokens_used: number };
}

function validateAnalysisResult(raw: any): AnalysisResult {
  return {
    new_characters: Array.isArray(raw.new_characters) ? raw.new_characters : [],
    new_relationships: Array.isArray(raw.new_relationships) ? raw.new_relationships : [],
    character_features: Array.isArray(raw.character_features) ? raw.character_features : [],
    new_locations: Array.isArray(raw.new_locations) ? raw.new_locations : [],
    new_organizations: Array.isArray(raw.new_organizations) ? raw.new_organizations : [],
    new_events: Array.isArray(raw.new_events) ? raw.new_events : [],
    world_setting_refs: Array.isArray(raw.world_setting_refs) ? raw.world_setting_refs : [],
    conflicts: Array.isArray(raw.conflicts) ? raw.conflicts : [],
  };
}

/**
 * 通用 AI 对话 — 自由形式的聊天交互
 *
 * 由调用方（API route）构建 System Prompt 并传入完整消息数组，
 * 本函数只负责调用 AI API 并返回文本。
 *
 * 与 analyzeChapterContent 的区别：
 * - analyze 需要 JSON 结构化输出（response_format: json_object），用于提取实体
 * - chatCompletion 返回纯文本，temperature 0.7，用于自由对话
 */
export async function chatCompletion(
  messages: { role: "system" | "user" | "assistant"; content: string }[]
): Promise<string> {
  const config = getAIConfig();
  if (!config.enabled) {
    throw new Error("AI_API_KEY 未配置");
  }

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`AI API error (${response.status}): ${err}`);
  }

  const data = await response.json();
  return data.choices[0].message.content.trim();
}

