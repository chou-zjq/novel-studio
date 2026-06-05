import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const SETTINGS_FILE = path.join(process.cwd(), "data", "settings.json");

// 所有已知 provider 的 key 列表
const KNOWN_PROVIDERS = ["deepseek", "agnes-ai", "openai", "custom"];

function readSettings(): Record<string, any> {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      return JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf-8"));
    }
  } catch {}
  return {};
}

function writeSettings(settings: Record<string, any>) {
  const dir = path.dirname(SETTINGS_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2));
}

// GET — 返回所有 provider 的配置状态
export async function GET() {
  const settings = readSettings();
  const active = settings.AI_PROVIDER || "deepseek";
  const providers = settings.providers || {};

  const result: Record<string, any> = {};
  for (const key of KNOWN_PROVIDERS) {
    const p = providers[key];
    result[key] = {
      configured: !!(p?.key),
      keyPreview: p?.key ? p.key.slice(0, 4) + "****" + p.key.slice(-4) : undefined,
      model: p?.model || undefined,
    };
  }

  return NextResponse.json({ active, providers: result });
}

// POST — 保存某个 provider 的 Key 并设为活跃
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { apiKey, apiBase, model, provider } = body;

  if (!apiKey || typeof apiKey !== "string" || apiKey.trim().length < 10) {
    return NextResponse.json({ error: "API Key 格式不正确" }, { status: 400 });
  }

  const settings = readSettings();
  if (!settings.providers) settings.providers = {};

  const pKey = provider || "deepseek";
  settings.providers[pKey] = {
    key: apiKey.trim(),
    base: apiBase || "",
    model: model || "",
  };
  settings.AI_PROVIDER = pKey;

  writeSettings(settings);

  return NextResponse.json({ success: true, provider: pKey });
}

// DELETE — 删除某个 provider 的 Key（不传 provider 则清空所有）
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const provider = searchParams.get("provider");

  const settings = readSettings();

  if (provider && settings.providers) {
    delete settings.providers[provider];
    // 如果删除的是活跃 provider，回退到第一个还有 key 的
    if (settings.AI_PROVIDER === provider) {
      const remaining = Object.keys(settings.providers).filter(
        (k) => settings.providers[k]?.key
      );
      settings.AI_PROVIDER = remaining[0] || "deepseek";
    }
  } else {
    // 清空所有
    settings.providers = {};
    settings.AI_PROVIDER = "deepseek";
  }

  writeSettings(settings);

  return NextResponse.json({ success: true });
}
