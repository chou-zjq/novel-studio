"use client";

import { useState, useEffect, useRef } from "react";
import { X, Key, ExternalLink, ChevronDown, Check } from "lucide-react";

// Provider 预设 — 每个 provider 的默认 Base URL 和模型
const PROVIDERS = [
  {
    key: "deepseek",
    name: "DeepSeek",
    baseUrl: "https://api.deepseek.com/v1",
    model: "deepseek-chat",
    helpUrl: "https://platform.deepseek.com/api_keys",
  },
  {
    key: "agnes-ai",
    name: "Agnes AI",
    baseUrl: "https://apihub.agnes-ai.com/v1",
    model: "agnes-2.0-flash",
    helpUrl: "https://platform.agnes-ai.com/",
  },
  {
    key: "openai",
    name: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o",
    helpUrl: "https://platform.openai.com/api-keys",
  },
  {
    key: "custom",
    name: "自定义",
    baseUrl: "",
    model: "",
    helpUrl: "",
  },
];

interface ApiKeyDialogProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

/** 每个 provider 在后端的配置状态 */
interface ProviderStatus {
  configured: boolean;
  keyPreview?: string;
  model?: string;
}

export default function ApiKeyDialog({ open, onClose, onSaved }: ApiKeyDialogProps) {
  const [apiKey, setApiKey] = useState("");
  const [apiBase, setApiBase] = useState("https://api.deepseek.com/v1");
  const [model, setModel] = useState("deepseek-chat");
  const [provider, setProvider] = useState("deepseek");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // 每个 provider 的保存状态（从后端拉取）
  const [providerStatuses, setProviderStatuses] = useState<Record<string, ProviderStatus>>({});
  const [activeProvider, setActiveProvider] = useState("deepseek");

  // 跟踪是否为程序化更新（provider 切换自动填充），避免切到自定义
  const programmaticUpdate = useRef(false);

  // 打开弹窗时加载所有 provider 状态
  useEffect(() => {
    if (!open) return;
    fetch("/api/settings/ai-key")
      .then((r) => r.json())
      .then((data) => {
        setProviderStatuses(data.providers || {});
        setActiveProvider(data.active || "deepseek");
        setProvider(data.active || "deepseek");
        // 自动加载活跃 provider 的配置
        const pStatus = data.providers?.[data.active || "deepseek"];
        if (pStatus?.configured) {
          setModel(pStatus.model || getPreset(data.active)?.model || "");
          setApiBase(getPreset(data.active)?.baseUrl || "");
        } else {
          const preset = getPreset(data.active || "deepseek");
          if (preset) {
            setApiBase(preset.baseUrl);
            setModel(preset.model);
          }
        }
        setApiKey(""); // 安全起见，不预填 Key
      });
    setError("");
  }, [open]);

  function getPreset(key: string) {
    return PROVIDERS.find((p) => p.key === key);
  }

  // Provider 切换 → 加载该 provider 的配置
  function handleProviderChange(newProvider: string) {
    setProvider(newProvider);
    const preset = getPreset(newProvider);
    const status = providerStatuses[newProvider];

    programmaticUpdate.current = true;

    if (status?.configured) {
      // 该 provider 有已保存的 Key → 复用 URL/Model，不填 Key
      setApiBase(preset?.baseUrl || "");
      setModel(status.model || preset?.model || "");
      setApiKey(""); // 留空 = 不修改
    } else if (preset && preset.key !== "custom") {
      setApiBase(preset.baseUrl);
      setModel(preset.model);
      setApiKey("");
    } else {
      setApiBase("");
      setModel("");
      setApiKey("");
    }
  }

  function handleBaseChange(value: string) {
    setApiBase(value);
    if (!programmaticUpdate.current) setProvider("custom");
    programmaticUpdate.current = false;
  }

  function handleModelChange(value: string) {
    setModel(value);
    if (!programmaticUpdate.current) setProvider("custom");
    programmaticUpdate.current = false;
  }

  async function handleSave() {
    if (apiKey.trim().length < 10) {
      setError("API Key 太短，请输入有效的 Key");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/settings/ai-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: apiKey.trim(),
          apiBase,
          model,
          provider,
        }),
      });
      const data = await res.json();
      if (data.success) {
        onSaved();
      } else {
        setError(data.error || "保存失败");
      }
    } catch {
      setError("网络错误");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    await fetch(`/api/settings/ai-key?provider=${encodeURIComponent(provider)}`, {
      method: "DELETE",
    });
    setApiKey("");
    // 刷新状态
    const res = await fetch("/api/settings/ai-key");
    const data = await res.json();
    setProviderStatuses(data.providers || {});
    onSaved();
  }

  if (!open) return null;

  const currentPreset = getPreset(provider);
  const currentStatus = providerStatuses[provider];
  const helpUrl = currentPreset?.helpUrl || "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* 遮罩 */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* 弹窗 */}
      <div
        className="relative w-full max-w-md rounded-xl shadow-2xl p-6"
        style={{ backgroundColor: "var(--color-surface)" }}
      >
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1 rounded hover:bg-[var(--color-border)]"
          style={{ color: "var(--color-text-muted)" }}
        >
          <X size={18} />
        </button>

        {/* 标题 */}
        <div className="flex items-center gap-2 mb-1">
          <Key size={20} style={{ color: "var(--color-accent)" }} />
          <h2 className="text-lg font-bold" style={{ color: "var(--color-text-primary)" }}>
            AI API 配置
          </h2>
        </div>
        <p className="text-xs mb-5" style={{ color: "var(--color-text-muted)" }}>
          每个提供商的 Key 独立保存，切换即可使用。
          {helpUrl && (
            <>
              {" "}
              <a
                href={helpUrl}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-0.5 underline"
                style={{ color: "var(--color-accent)" }}
              >
                获取 Key <ExternalLink size={10} />
              </a>
            </>
          )}
        </p>

        {/* 表单 */}
        <div className="space-y-4">
          {/* Provider 选择器 — 带配置状态指示 */}
          <div>
            <label className="form-label">AI 提供商</label>
            <div className="relative">
              <select
                value={provider}
                onChange={(e) => handleProviderChange(e.target.value)}
                className="w-full form-input appearance-none pr-8 cursor-pointer"
              >
                {PROVIDERS.map((p) => {
                  const saved = providerStatuses[p.key]?.configured;
                  return (
                    <option key={p.key} value={p.key}>
                      {p.name}{saved ? " ✓" : ""}
                    </option>
                  );
                })}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "var(--color-text-muted)" }}
              />
            </div>
            {/* 各 provider 状态指示器 */}
            <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1.5">
              {PROVIDERS.filter((p) => providerStatuses[p.key]?.configured).map((p) => (
                <span
                  key={p.key}
                  className="inline-flex items-center gap-0.5 text-xs cursor-pointer hover:underline"
                  style={{
                    color: p.key === activeProvider ? "var(--color-accent)" : "var(--color-text-muted)",
                    fontWeight: p.key === activeProvider ? 600 : 400,
                  }}
                  onClick={() => handleProviderChange(p.key)}
                >
                  <Check size={10} />
                  {p.name}
                </span>
              ))}
            </div>
          </div>

          {/* 已配置提示 */}
          {currentStatus?.configured && !apiKey && (
            <div
              className="text-xs p-2 rounded"
              style={{ backgroundColor: "var(--color-accent-light)", color: "var(--color-accent)" }}
            >
              已配置 Key：{currentStatus.keyPreview}（模型：{currentStatus.model}）
              <br />
              留空则不修改，输入新 Key 将覆盖。
            </div>
          )}

          <div>
            <label className="form-label">API Key *</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full form-input"
              placeholder={currentStatus?.configured ? "留空则不修改" : "sk-..."}
              autoFocus
            />
          </div>

          <div>
            <label className="form-label">API Base URL</label>
            <input
              type="text"
              value={apiBase}
              onChange={(e) => handleBaseChange(e.target.value)}
              className="w-full form-input"
              placeholder="https://api.deepseek.com/v1"
            />
          </div>

          <div>
            <label className="form-label">模型</label>
            <input
              type="text"
              value={model}
              onChange={(e) => handleModelChange(e.target.value)}
              className="w-full form-input"
              placeholder="deepseek-chat"
            />
          </div>

          {error && <p className="form-error text-sm">{error}</p>}

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={saving || !apiKey.trim()}
              className="form-btn-primary"
            >
              {saving ? "保存中..." : "保存"}
            </button>
            {currentStatus?.configured && (
              <button onClick={handleDelete} className="form-btn-danger text-xs">
                删除此 Key
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
