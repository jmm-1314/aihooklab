# AIHookLab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-page AI hook generator app with Next.js + TypeScript + Tailwind — dark tech aesthetic, zero external UI dependencies.

**Architecture:** Single page at `/`, `POST /api/generate` proxies to OpenAI-compatible LLM. All state is client-side React state + localStorage. No database, no auth, no multi-page routing.

**Tech Stack:** Next.js 15 (App Router), TypeScript 5, Tailwind CSS 4, React 19, zero runtime dependencies.

---

### Task 1: Project Scaffolding

**Files:**
- Create: entire project via `create-next-app`

- [ ] **Step 1: Scaffold Next.js project**

```bash
cd c:/Users/Administrator/Desktop/AIhook
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*" --use-npm --no-turbopack
```

Answer prompts: yes to all defaults.

Expected: Project scaffolded with `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `package.json`, `tsconfig.json`, `tailwind.config.ts` (or postcss config depending on latest).

- [ ] **Step 2: Verify scaffold runs**

```bash
npm run dev
```

Expected: dev server starts on `http://localhost:3000`. Kill the server after verification.

- [ ] **Step 3: Initialize git and commit**

```bash
git init
git add -A
git commit -m "chore: scaffold next.js project"
```

---

### Task 2: Types & Constants

**Files:**
- Create: `lib/types.ts`
- Create: `lib/constants.ts`

- [ ] **Step 1: Create lib/types.ts**

```typescript
// lib/types.ts

export type Platform = "xiaohongshu" | "douyin" | "bilibili" | "youtube" | "x";

export type ContentType = "video" | "image_text" | "product_ad" | "tutorial" | "opinion";

export interface GenerateRequest {
  topic: string;
  platform: Platform;
  contentType: ContentType;
}

export interface HookResult {
  id: string;
  text: string;
  style: string;
  score: number;
  reason: string;
  isFavorited?: boolean;
}

export interface GenerationRecord {
  id: string;
  topic: string;
  platform: Platform;
  contentType: ContentType;
  hooks: HookResult[];
  createdAt: number;
}

export interface GenerateResponse {
  success: boolean;
  hooks?: HookResult[];
  error?: string;
}

export interface ApiHookItem {
  text: string;
  style: string;
  score: number;
  reason: string;
}

export interface ApiGenerateResponse {
  hooks: ApiHookItem[];
}
```

- [ ] **Step 2: Create lib/constants.ts**

```typescript
// lib/constants.ts
import { Platform, ContentType } from "./types";

export const PLATFORM_LABELS: Record<Platform, string> = {
  xiaohongshu: "小红书",
  douyin: "抖音",
  bilibili: "B站",
  youtube: "YouTube",
  x: "X",
};

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  video: "视频",
  image_text: "图文",
  product_ad: "产品广告",
  tutorial: "教程",
  opinion: "观点帖",
};

export const PLATFORM_OPTIONS: { value: Platform; label: string }[] = [
  { value: "xiaohongshu", label: "小红书" },
  { value: "douyin", label: "抖音" },
  { value: "bilibili", label: "B站" },
  { value: "youtube", label: "YouTube" },
  { value: "x", label: "X" },
];

export const CONTENT_TYPE_OPTIONS: { value: ContentType; label: string }[] = [
  { value: "video", label: "视频" },
  { value: "image_text", label: "图文" },
  { value: "product_ad", label: "产品广告" },
  { value: "tutorial", label: "教程" },
  { value: "opinion", label: "观点帖" },
];

export const SYSTEM_PROMPT = `你是一个顶尖社交媒体内容策略师，精通各大平台的爆款内容规律。
你的任务是根据用户给定的主题、平台和内容类型，生成10个不同风格的爆款开头hook。

要求：
1. 每个hook长度在15-50字之间，简洁有力，适合目标平台的阅读节奏
2. 10个hook的风格必须各不相同，覆盖不同的爆款逻辑和心理机制
3. 每个hook需要返回：
   - text: hook文案正文
   - style: 风格标签（2-4个汉字，如"反常识型""悬念型""痛点直击"）
   - score: 点击欲评分（0.5-5.0，半星步进，1.0=普通，3.0=良好，5.0=极强）
   - reason: 推荐理由（一句话，说明这条为什么容易获得点击）

风格多样性参考（不限于此，鼓励创新）：
反常识冲击、痛点直击、悬念钩子、数字清单、身份标签、
恐吓焦虑、结果承诺、故事开头、强烈对比、对话体代入、
热点借势、权威背书、情感共鸣

平台语言偏好：
- 小红书：亲切口语风格，善用emoji，第一人称叙述，有"姐妹"感
- 抖音：强节奏感，前3秒抓人，语气可以夸张，感叹号友好
- B站：融入弹幕文化，可以玩梗，语气偏年轻化、二次元化
- YouTube：信息量大，可以中英文夹杂，有权威感或专业感
- X：极简有力，观点鲜明，适合碎片化阅读，不超过140字

内容类型适配：
- 视频：强调视觉冲击和"看完你就懂了"
- 图文：强调信息密度和"收藏备用"
- 产品广告：强调痛点场景和解决方案
- 教程：强调"从小白到高手"的转变
- 观点帖：强调立场鲜明和引发讨论

请确保每条hook都精准适配目标平台的语言习惯和内容类型的传播规律。`;

export const HISTORY_STORAGE_KEY = "aihooklab-history";
export const FAVORITES_STORAGE_KEY = "aihooklab-favorites";
export const MAX_HISTORY_ITEMS = 50;
```

- [ ] **Step 3: Commit**

```bash
git add lib/types.ts lib/constants.ts
git commit -m "feat: add types and constants"
```

---

### Task 3: localStorage Helpers

**Files:**
- Create: `lib/storage.ts`

- [ ] **Step 1: Create lib/storage.ts**

```typescript
// lib/storage.ts
import {
  GenerationRecord,
  HookResult,
  HISTORY_STORAGE_KEY,
  FAVORITES_STORAGE_KEY,
  MAX_HISTORY_ITEMS,
} from "./constants";

export function getHistory(): GenerationRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as GenerationRecord[];
  } catch {
    return [];
  }
}

export function saveGeneration(record: GenerationRecord): void {
  if (typeof window === "undefined") return;
  try {
    const history = getHistory();
    history.unshift(record);
    if (history.length > MAX_HISTORY_ITEMS) {
      history.splice(MAX_HISTORY_ITEMS);
    }
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch {
    // localStorage full or unavailable — silently ignore
  }
}

export function getFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

export function toggleFavorite(hookId: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const favorites = getFavorites();
    const index = favorites.indexOf(hookId);
    if (index >= 0) {
      favorites.splice(index, 1);
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
      return false; // now unfavorited
    } else {
      favorites.push(hookId);
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
      return true; // now favorited
    }
  } catch {
    return false;
  }
}

export function isFavorited(hookId: string): boolean {
  return getFavorites().includes(hookId);
}

export function injectFavorites(hooks: HookResult[]): HookResult[] {
  const favSet = new Set(getFavorites());
  return hooks.map((h) => ({ ...h, isFavorited: favSet.has(h.id) }));
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/storage.ts
git commit -m "feat: add localStorage helpers"
```

---

### Task 4: API Route (POST /api/generate)

**Files:**
- Create: `app/api/generate/route.ts`

- [ ] **Step 1: Create directory and route.ts**

```bash
mkdir -p app/api/generate
```

- [ ] **Step 2: Write app/api/generate/route.ts**

```typescript
// app/api/generate/route.ts
import { NextResponse } from "next/server";
import {
  GenerateRequest,
  GenerateResponse,
  ApiGenerateResponse,
} from "@/lib/types";
import {
  SYSTEM_PROMPT,
  PLATFORM_LABELS,
  CONTENT_TYPE_LABELS,
} from "@/lib/constants";
import { Platform, ContentType } from "@/lib/types";

export async function POST(request: Request) {
  // 1. Read environment variables
  const apiKey = process.env.AI_API_KEY;
  const baseUrl = process.env.AI_BASE_URL || "https://api.openai.com/v1";
  const model = process.env.AI_MODEL || "gpt-4o";

  if (!apiKey) {
    return NextResponse.json(
      {
        success: false,
        error:
          "API Key 未配置。请在 .env.local 中设置 AI_API_KEY。\n\n参考 .env.example 文件获取配置指引。",
      } satisfies GenerateResponse,
      { status: 401 }
    );
  }

  // 2. Parse request body
  let body: GenerateRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "请求格式无效，请重试。" } satisfies GenerateResponse,
      { status: 400 }
    );
  }

  const { topic, platform, contentType } = body;

  // 3. Validate
  if (!topic || topic.trim().length === 0) {
    return NextResponse.json(
      { success: false, error: "请提供主题内容。" } satisfies GenerateResponse,
      { status: 400 }
    );
  }

  const platformLabel = PLATFORM_LABELS[platform as Platform];
  const contentTypeLabel = CONTENT_TYPE_LABELS[contentType as ContentType];

  if (!platformLabel || !contentTypeLabel) {
    return NextResponse.json(
      { success: false, error: "无效的平台或内容类型。" } satisfies GenerateResponse,
      { status: 400 }
    );
  }

  // 4. Call LLM
  try {
    const llmResponse = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        ...(process.env.AI_API_VERSION
          ? { "api-version": process.env.AI_API_VERSION }
          : {}),
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `主题：${topic.trim()}\n平台：${platformLabel}\n内容类型：${contentTypeLabel}\n请生成10个不同风格的爆款开头hook。`,
          },
        ],
        response_format: { type: "json_object" },
        temperature: 0.9,
        max_tokens: 4096,
      }),
      signal: AbortSignal.timeout(30_000),
    });

    // Handle non-OK responses
    if (llmResponse.status === 401 || llmResponse.status === 403) {
      return NextResponse.json(
        {
          success: false,
          error: "API Key 无效或已过期。请检查 .env.local 中的 AI_API_KEY。",
        } satisfies GenerateResponse,
        { status: 502 }
      );
    }

    if (llmResponse.status === 429) {
      return NextResponse.json(
        {
          success: false,
          error: "请求太频繁，模型服务限流。请稍后再试。",
        } satisfies GenerateResponse,
        { status: 502 }
      );
    }

    if (!llmResponse.ok) {
      return NextResponse.json(
        {
          success: false,
          error: `模型服务返回错误 (${llmResponse.status})，请稍后重试。`,
        } satisfies GenerateResponse,
        { status: 502 }
      );
    }

    // 5. Parse response
    const data = await llmResponse.json();
    const content = data?.choices?.[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        {
          success: false,
          error: "模型返回为空，请重试。",
        } satisfies GenerateResponse,
        { status: 502 }
      );
    }

    // 6. Parse JSON from model response
    let parsed: ApiGenerateResponse;
    try {
      // The content should already be JSON since we used response_format
      parsed =
        typeof content === "string" ? JSON.parse(content) : content;
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "模型返回格式异常，请重试。",
        } satisfies GenerateResponse,
        { status: 502 }
      );
    }

    // 7. Validate structure
    if (
      !parsed.hooks ||
      !Array.isArray(parsed.hooks) ||
      parsed.hooks.length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "模型返回数据不完整，请重试。",
        } satisfies GenerateResponse,
        { status: 502 }
      );
    }

    // 8. Normalize: ensure exactly 10 hooks, clamp scores
    const normalizedHooks = parsed.hooks.slice(0, 10).map((h) => ({
      id: "", // will be filled client-side
      text: String(h.text || "").slice(0, 120),
      style: String(h.style || "创意型").slice(0, 10),
      score: Math.max(0.5, Math.min(5.0, Math.round((Number(h.score) || 3.0) * 2) / 2)),
      reason: String(h.reason || "暂无推荐理由").slice(0, 200),
    }));

    return NextResponse.json({
      success: true,
      hooks: normalizedHooks,
    } satisfies GenerateResponse);
  } catch (err) {
    // Timeout or network error
    if (err instanceof Error && err.name === "TimeoutError") {
      return NextResponse.json(
        {
          success: false,
          error: "连接模型服务超时。请检查 BASE_URL 配置或稍后重试。",
        } satisfies GenerateResponse,
        { status: 504 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: "无法连接到模型服务。请检查网络连接和 AI_BASE_URL 配置。",
      } satisfies GenerateResponse,
      { status: 502 }
    );
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add app/api/generate/route.ts
git commit -m "feat: add API route for hook generation"
```

---

### Task 5: Tailwind Theme & Global Styles

**Files:**
- Modify: `app/globals.css`

- [ ] **Step 1: Replace app/globals.css**

Read the existing file first, then replace entirely with:

```css
/* app/globals.css */
@import "tailwindcss";

@theme {
  --color-bg-root: #0a0a0b;
  --color-bg-card: #111113;
  --color-bg-hover: #1a1a1d;
  --color-border-card: rgba(255, 255, 255, 0.06);
  --color-border-hover: rgba(255, 255, 255, 0.12);
  --color-border-focus: rgba(255, 255, 255, 0.2);
  --color-text-primary: #f1f1f3;
  --color-text-secondary: #a1a1a6;
  --color-text-tertiary: #6f6f73;
  --color-accent: #f59e0b;
  --color-accent-glow: rgba(245, 158, 11, 0.15);
  --color-error: #ef4444;
  --color-error-bg: rgba(239, 68, 68, 0.1);
  --color-success: #22c55e;
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
}

/* Dot grid background pattern */
.bg-dot-grid {
  background-image: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.035) 1px,
    transparent 1px
  );
  background-size: 24px 24px;
}

/* Shimmer animation for skeleton cards */
@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

.animate-shimmer {
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.03) 25%,
    rgba(255, 255, 255, 0.06) 50%,
    rgba(255, 255, 255, 0.03) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s ease-in-out infinite;
}

/* Stagger fade-in animation for cards */
@keyframes cardIn {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-card-in {
  opacity: 0;
  animation: cardIn 0.4s ease-out forwards;
}

/* Slide-in for drawer */
@keyframes slideInRight {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}

@keyframes slideInUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.animate-drawer-desktop {
  animation: slideInRight 0.3s ease-out;
}

.animate-drawer-mobile {
  animation: slideInUp 0.3s ease-out;
}

/* Shake animation for validation errors */
@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-4px);
  }
  75% {
    transform: translateX(4px);
  }
}

.animate-shake {
  animation: shake 0.3s ease-in-out;
}

/* Favorite star fill animation */
@keyframes starPop {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.3);
  }
  100% {
    transform: scale(1);
  }
}

.animate-star-pop {
  animation: starPop 0.3s ease-out;
}

/* Scrollbar styling */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* Base body styles */
body {
  background-color: var(--color-bg-root);
  color: var(--color-text-primary);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

- [ ] **Step 2: Commit**

```bash
git add app/globals.css
git commit -m "feat: add Tailwind dark theme and animations"
```

---

### Task 6: Root Layout

**Files:**
- Modify: `app/layout.tsx`

- [ ] **Step 1: Replace app/layout.tsx**

Read the existing file first, then replace entirely with:

```tsx
// app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AIHookLab — AI 爆款开头生成器",
  description:
    "输入主题，选择平台和内容类型，AI 一次生成 10 个不同风格的爆款开头 hook。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-bg-root text-text-primary font-sans antialiased bg-dot-grid">
        {children}
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/layout.tsx
git commit -m "feat: add root layout with dark theme and Inter font"
```

---

### Task 7: StarRating Component

**Files:**
- Create: `components/StarRating.tsx`

- [ ] **Step 1: Create components/StarRating.tsx**

```tsx
// components/StarRating.tsx

interface StarRatingProps {
  score: number; // 0.5–5.0
  size?: "sm" | "md" | "lg";
}

export default function StarRating({ score, size = "md" }: StarRatingProps) {
  const sizeClasses = {
    sm: "text-sm gap-0.5",
    md: "text-base gap-0.5",
    lg: "text-xl gap-1",
  };

  const stars: ("full" | "half" | "empty")[] = [];
  for (let i = 1; i <= 5; i++) {
    if (score >= i) {
      stars.push("full");
    } else if (score >= i - 0.5) {
      stars.push("half");
    } else {
      stars.push("empty");
    }
  }

  return (
    <div className={`flex items-center ${sizeClasses[size]}`} aria-label={`评分 ${score} / 5`}>
      {stars.map((star, i) => (
        <span key={i} className="relative inline-block">
          {star === "full" && (
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="currentColor"
              className="text-accent"
            >
              <path d="M8 1l1.88 5.104a.5.5 0 00.475.346H15.5l-4.245 3.085a.5.5 0 00-.182.559L12.953 15 8 11.916 3.047 15l1.88-4.906a.5.5 0 00-.182-.559L.5 6.45h5.145a.5.5 0 00.475-.346L8 1z" />
            </svg>
          )}
          {star === "half" && (
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              className="text-accent"
            >
              <defs>
                <linearGradient id={`half-${i}`}>
                  <stop offset="50%" stopColor="currentColor" />
                  <stop offset="50%" stopColor="transparent" />
                </linearGradient>
              </defs>
              <path
                d="M8 1l1.88 5.104a.5.5 0 00.475.346H15.5l-4.245 3.085a.5.5 0 00-.182.559L12.953 15 8 11.916 3.047 15l1.88-4.906a.5.5 0 00-.182-.559L.5 6.45h5.145a.5.5 0 00.475-.346L8 1z"
                fill={`url(#half-${i})`}
                stroke="currentColor"
                strokeWidth="0.5"
              />
            </svg>
          )}
          {star === "empty" && (
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              className="text-text-tertiary"
            >
              <path d="M8 1l1.88 5.104a.5.5 0 00.475.346H15.5l-4.245 3.085a.5.5 0 00-.182.559L12.953 15 8 11.916 3.047 15l1.88-4.906a.5.5 0 00-.182-.559L.5 6.45h5.145a.5.5 0 00.475-.346L8 1z" />
            </svg>
          )}
        </span>
      ))}
      <span className="ml-1.5 text-text-secondary text-sm font-medium">
        {score.toFixed(1)}
      </span>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/StarRating.tsx
git commit -m "feat: add StarRating component"
```

---

### Task 8: ErrorAlert Component

**Files:**
- Create: `components/ErrorAlert.tsx`

- [ ] **Step 1: Create components/ErrorAlert.tsx**

```tsx
// components/ErrorAlert.tsx

interface ErrorAlertProps {
  message: string;
  type?: "api-key" | "network" | "general";
  onDismiss?: () => void;
}

export default function ErrorAlert({
  message,
  type = "general",
  onDismiss,
}: ErrorAlertProps) {
  const icons: Record<string, string> = {
    "api-key": "🔑",
    network: "🌐",
    general: "⚠️",
  };

  return (
    <div className="w-full max-w-2xl mx-auto rounded-xl border border-red-500/20 bg-error-bg p-4 flex items-start gap-3">
      <span className="text-lg flex-shrink-0 mt-0.5">{icons[type]}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-red-400 font-medium whitespace-pre-line">
          {message}
        </p>
        {type === "api-key" && (
          <div className="mt-3 p-3 rounded-lg bg-bg-card border border-border-card">
            <p className="text-xs text-text-tertiary mb-2">
              配置步骤：
            </p>
            <ol className="text-xs text-text-secondary space-y-1 list-decimal list-inside">
              <li>复制 .env.example 为 .env.local</li>
              <li>填入你的 API Key、Base URL 和模型名称</li>
              <li>重启开发服务器</li>
            </ol>
            <p className="text-xs text-text-tertiary mt-2">
              .env.example 文件位于项目根目录，参考其格式配置即可。
            </p>
          </div>
        )}
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="flex-shrink-0 text-text-tertiary hover:text-text-secondary transition-colors text-sm"
          aria-label="关闭"
        >
          ✕
        </button>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/ErrorAlert.tsx
git commit -m "feat: add ErrorAlert component"
```

---

### Task 9: EmptyState Component

**Files:**
- Create: `components/EmptyState.tsx`

- [ ] **Step 1: Create components/EmptyState.tsx**

```tsx
// components/EmptyState.tsx

interface EmptyStateProps {
  icon: string;
  title: string;
  description?: string;
  size?: "sm" | "md";
}

export default function EmptyState({
  icon,
  title,
  description,
  size = "md",
}: EmptyStateProps) {
  const sizeClasses = {
    sm: "text-2xl py-6",
    md: "text-4xl py-12",
  };

  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${sizeClasses[size]}`}
    >
      <span className="mb-3 opacity-50">{icon}</span>
      <p className="text-text-secondary text-sm font-medium">{title}</p>
      {description && (
        <p className="text-text-tertiary text-xs mt-1.5 max-w-xs">
          {description}
        </p>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/EmptyState.tsx
git commit -m "feat: add EmptyState component"
```

---

### Task 10: HookCard Component

**Files:**
- Create: `components/HookCard.tsx`

- [ ] **Step 1: Create components/HookCard.tsx**

```tsx
// components/HookCard.tsx
"use client";

import { useState, useCallback } from "react";
import { HookResult } from "@/lib/types";
import { toggleFavorite } from "@/lib/storage";
import StarRating from "./StarRating";

interface HookCardProps {
  hook: HookResult;
  index: number;
  onFavoriteToggle: (hookId: string) => void;
}

export default function HookCard({
  hook,
  index,
  onFavoriteToggle,
}: HookCardProps) {
  const [copied, setCopied] = useState(false);
  const [favoriteAnimating, setFavoriteAnimating] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(hook.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for insecure contexts
      const textarea = document.createElement("textarea");
      textarea.value = hook.text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [hook.text]);

  const handleFavorite = useCallback(() => {
    setFavoriteAnimating(true);
    toggleFavorite(hook.id);
    onFavoriteToggle(hook.id);
    setTimeout(() => setFavoriteAnimating(false), 300);
  }, [hook.id, onFavoriteToggle]);

  return (
    <div
      className="rounded-2xl border border-border-card bg-bg-card p-5 flex flex-col gap-3
                 transition-all duration-200 ease-out
                 hover:border-border-hover hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(0,0,0,0.3)]
                 animate-card-in"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Star Rating */}
      <div className="flex items-center justify-between">
        <StarRating score={hook.score} size="sm" />
        <span className="text-xs text-text-tertiary">#{index + 1}</span>
      </div>

      {/* Hook Text */}
      <p className="text-text-primary text-sm leading-relaxed font-medium min-h-[3.5rem]">
        {hook.text}
      </p>

      {/* Style Badge */}
      <div>
        <span
          className="inline-block px-2.5 py-0.5 text-xs rounded-full
                        bg-accent-glow text-accent font-medium border border-accent/20"
        >
          {hook.style}
        </span>
      </div>

      {/* Reason */}
      <p className="text-xs text-text-tertiary leading-relaxed">
        💡 {hook.reason}
      </p>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-1 border-t border-border-card">
        <button
          onClick={handleCopy}
          className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200
            ${
              copied
                ? "bg-success/10 text-success border border-success/20"
                : "bg-bg-hover text-text-secondary hover:text-text-primary border border-border-card hover:border-border-hover"
            }`}
        >
          {copied ? "已复制 ✓" : "📋 复制"}
        </button>
        <button
          onClick={handleFavorite}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200 border
            ${
              hook.isFavorited
                ? "bg-accent-glow text-accent border-accent/20"
                : "bg-bg-hover text-text-secondary hover:text-text-primary border-border-card hover:border-border-hover"
            }
            ${favoriteAnimating ? "animate-star-pop" : ""}`}
          aria-label={hook.isFavorited ? "取消收藏" : "收藏"}
        >
          {hook.isFavorited ? "⭐ 已收藏" : "☆ 收藏"}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/HookCard.tsx
git commit -m "feat: add HookCard component with copy and favorite"
```

---

### Task 11: HookGrid Component

**Files:**
- Create: `components/HookGrid.tsx`

- [ ] **Step 1: Create components/HookGrid.tsx**

```tsx
// components/HookGrid.tsx
import { HookResult } from "@/lib/types";
import HookCard from "./HookCard";

interface HookGridProps {
  hooks: HookResult[];
  onFavoriteToggle: (hookId: string) => void;
}

export default function HookGrid({ hooks, onFavoriteToggle }: HookGridProps) {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {hooks.map((hook, index) => (
          <HookCard
            key={hook.id}
            hook={hook}
            index={index}
            onFavoriteToggle={onFavoriteToggle}
          />
        ))}
      </div>
    </div>
  );
}

// Skeleton grid shown during loading
export function HookGridSkeleton() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-border-card bg-bg-card p-5 flex flex-col gap-3 animate-shimmer"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-24 bg-bg-hover rounded" />
              <div className="h-3 w-6 bg-bg-hover rounded" />
            </div>
            <div className="space-y-2">
              <div className="h-3 w-full bg-bg-hover rounded" />
              <div className="h-3 w-3/4 bg-bg-hover rounded" />
            </div>
            <div className="h-5 w-20 bg-bg-hover rounded-full" />
            <div className="h-3 w-full bg-bg-hover rounded" />
            <div className="flex gap-2 pt-1 border-t border-border-card">
              <div className="flex-1 h-7 bg-bg-hover rounded-lg" />
              <div className="w-20 h-7 bg-bg-hover rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/HookGrid.tsx
git commit -m "feat: add HookGrid with skeleton loading state"
```

---

### Task 12: InputPanel Component

**Files:**
- Create: `components/InputPanel.tsx`

- [ ] **Step 1: Create components/InputPanel.tsx**

```tsx
// components/InputPanel.tsx
"use client";

import { useState, useCallback } from "react";
import { Platform, ContentType } from "@/lib/types";
import { PLATFORM_OPTIONS, CONTENT_TYPE_OPTIONS } from "@/lib/constants";

interface InputPanelProps {
  onGenerate: (topic: string, platform: Platform, contentType: ContentType) => void;
  isGenerating: boolean;
}

export default function InputPanel({ onGenerate, isGenerating }: InputPanelProps) {
  const [topic, setTopic] = useState("");
  const [platform, setPlatform] = useState<Platform>("xiaohongshu");
  const [contentType, setContentType] = useState<ContentType>("video");
  const [topicError, setTopicError] = useState(false);

  const handleGenerate = useCallback(() => {
    const trimmed = topic.trim();
    if (!trimmed) {
      setTopicError(true);
      setTimeout(() => setTopicError(false), 600);
      return;
    }
    setTopicError(false);
    onGenerate(trimmed, platform, contentType);
  }, [topic, platform, contentType, onGenerate]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !isGenerating) {
        handleGenerate();
      }
    },
    [handleGenerate, isGenerating]
  );

  return (
    <div className="w-full max-w-2xl mx-auto px-4 sm:px-0">
      {/* Topic Input */}
      <div className="mb-6">
        <div className="relative">
          <input
            type="text"
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              if (topicError) setTopicError(false);
            }}
            onKeyDown={handleKeyDown}
            placeholder="输入一个主题，比如：AI 取代人类工作、如何自学编程..."
            maxLength={80}
            disabled={isGenerating}
            className={`w-full rounded-xl border bg-bg-card px-4 py-3.5 text-sm text-text-primary
                       placeholder:text-text-tertiary outline-none transition-all duration-200
                       ${
                         topicError
                           ? "border-red-500/50 animate-shake"
                           : "border-border-card focus:border-border-focus"
                       }
                       disabled:opacity-60 disabled:cursor-not-allowed`}
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-tertiary">
            {topic.length}/80
          </span>
        </div>
        {topicError && (
          <p className="text-xs text-red-400 mt-1.5 ml-1">先写个主题吧</p>
        )}
      </div>

      {/* Platform Selector */}
      <div className="mb-4">
        <p className="text-xs text-text-tertiary mb-2 ml-1">选择平台</p>
        <div className="flex flex-wrap gap-2">
          {PLATFORM_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setPlatform(opt.value)}
              disabled={isGenerating}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 border
                ${
                  platform === opt.value
                    ? "bg-accent-glow text-accent border-accent/20"
                    : "bg-bg-card text-text-secondary hover:text-text-primary border-border-card hover:border-border-hover"
                }
                disabled:opacity-60 disabled:cursor-not-allowed`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content Type Selector */}
      <div className="mb-6">
        <p className="text-xs text-text-tertiary mb-2 ml-1">内容类型</p>
        <div className="flex flex-wrap gap-2">
          {CONTENT_TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setContentType(opt.value)}
              disabled={isGenerating}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 border
                ${
                  contentType === opt.value
                    ? "bg-accent-glow text-accent border-accent/20"
                    : "bg-bg-card text-text-secondary hover:text-text-primary border-border-card hover:border-border-hover"
                }
                disabled:opacity-60 disabled:cursor-not-allowed`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Generate Button */}
      <button
        onClick={handleGenerate}
        disabled={isGenerating}
        className="w-full rounded-xl bg-accent text-[#0A0A0B] font-semibold py-3.5 text-sm
                   transition-all duration-200 hover:brightness-110 active:scale-[0.99]
                   disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:brightness-100
                   flex items-center justify-center gap-2"
      >
        {isGenerating ? (
          <>
            <svg
              className="animate-spin h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            生成中...
          </>
        ) : (
          <>✨ 生成 10 个 Hook</>
        )}
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/InputPanel.tsx
git commit -m "feat: add InputPanel with platform and content type selectors"
```

---

### Task 13: HistoryDrawer Component

**Files:**
- Create: `components/HistoryDrawer.tsx`

- [ ] **Step 1: Create components/HistoryDrawer.tsx**

```tsx
// components/HistoryDrawer.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { GenerationRecord, HookResult } from "@/lib/types";
import { getHistory, getFavorites } from "@/lib/storage";
import { PLATFORM_LABELS, CONTENT_TYPE_LABELS } from "@/lib/constants";
import EmptyState from "./EmptyState";
import StarRating from "./StarRating";

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  allHooks: HookResult[]; // current session hooks for favorites tab
  onFavoriteToggle: (hookId: string) => void;
}

type Tab = "history" | "favorites";

export default function HistoryDrawer({
  isOpen,
  onClose,
  allHooks,
  onFavoriteToggle,
}: HistoryDrawerProps) {
  const [activeTab, setActiveTab] = useState<Tab>("history");
  const [history, setHistory] = useState<GenerationRecord[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Load data when drawer opens
  useEffect(() => {
    if (isOpen) {
      setHistory(getHistory());
      setFavoriteIds(new Set(getFavorites()));
    }
  }, [isOpen]);

  // Close on ESC
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handler);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  const handleFavoriteToggle = useCallback(
    (hookId: string) => {
      onFavoriteToggle(hookId);
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (next.has(hookId)) {
          next.delete(hookId);
        } else {
          next.add(hookId);
        }
        return next;
      });
    },
    [onFavoriteToggle]
  );

  const favoriteHooks = allHooks.filter((h) => favoriteIds.has(h.id));

  // Group favorites by their source generation (if not in current session, show standalone)
  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    const month = d.getMonth() + 1;
    const day = d.getDate();
    const hours = d.getHours().toString().padStart(2, "0");
    const minutes = d.getMinutes().toString().padStart(2, "0");
    return `${month}月${day}日 ${hours}:${minutes}`;
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`fixed z-50 bg-bg-root border-border-card
          // Desktop: right-side drawer
          right-0 top-0 bottom-0 w-full sm:w-[420px]
          border-l animate-drawer-desktop
          // Mobile: bottom sheet
          max-sm:left-0 max-sm:right-0 max-sm:top-auto max-sm:bottom-0 max-sm:h-[85vh]
          max-sm:rounded-t-2xl max-sm:border-t max-sm:border-l-0 max-sm:animate-drawer-mobile`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-card">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab("history")}
              className={`text-sm font-medium transition-colors pb-0.5
                ${
                  activeTab === "history"
                    ? "text-accent border-b-2 border-accent"
                    : "text-text-tertiary hover:text-text-secondary"
                }`}
            >
              历史记录
            </button>
            <button
              onClick={() => setActiveTab("favorites")}
              className={`text-sm font-medium transition-colors pb-0.5
                ${
                  activeTab === "favorites"
                    ? "text-accent border-b-2 border-accent"
                    : "text-text-tertiary hover:text-text-secondary"
                }`}
            >
              收藏 ({favoriteIds.size})
            </button>
          </div>
          <button
            onClick={onClose}
            className="text-text-tertiary hover:text-text-secondary transition-colors text-lg"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto h-[calc(100%-57px)] p-4">
          {/* History Tab */}
          {activeTab === "history" && (
            <>
              {history.length === 0 ? (
                <EmptyState
                  icon="📝"
                  title="还没有生成记录"
                  description="去生成你的第一组 Hook 吧"
                  size="sm"
                />
              ) : (
                <div className="space-y-3">
                  {history.map((record) => (
                    <div
                      key={record.id}
                      className="rounded-xl border border-border-card bg-bg-card overflow-hidden"
                    >
                      <button
                        onClick={() =>
                          setExpandedId(
                            expandedId === record.id ? null : record.id
                          )
                        }
                        className="w-full px-4 py-3 text-left hover:bg-bg-hover transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-text-tertiary">
                            {formatDate(record.createdAt)}
                          </span>
                          <span className="text-xs text-accent">
                            {PLATFORM_LABELS[record.platform]} ·{" "}
                            {CONTENT_TYPE_LABELS[record.contentType]}
                          </span>
                        </div>
                        <p className="text-sm text-text-primary mt-1 truncate">
                          {record.topic}
                        </p>
                        <p className="text-xs text-text-tertiary mt-0.5">
                          {record.hooks.length} 条 Hook
                        </p>
                      </button>

                      {/* Expanded: show hooks */}
                      {expandedId === record.id && (
                        <div className="border-t border-border-card px-4 py-3 space-y-3 max-h-80 overflow-y-auto">
                          {record.hooks.map((hook, i) => (
                            <div
                              key={hook.id || i}
                              className="bg-bg-hover rounded-lg p-3"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <StarRating score={hook.score} size="sm" />
                                <button
                                  onClick={() => handleCopy(hook.text)}
                                  className="text-xs text-text-tertiary hover:text-text-secondary transition-colors"
                                >
                                  📋
                                </button>
                              </div>
                              <p className="text-xs text-text-primary">
                                {hook.text}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs text-accent">
                                  {hook.style}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Favorites Tab */}
          {activeTab === "favorites" && (
            <>
              {favoriteHooks.length === 0 ? (
                <EmptyState
                  icon="⭐"
                  title="还没有收藏"
                  description="看到喜欢的 Hook 就点个星标吧"
                  size="sm"
                />
              ) : (
                <div className="space-y-3">
                  {favoriteHooks.map((hook, i) => (
                    <div
                      key={hook.id}
                      className="rounded-xl border border-border-card bg-bg-card p-4"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <StarRating score={hook.score} size="sm" />
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleCopy(hook.text)}
                            className="text-xs px-2 py-1 rounded bg-bg-hover text-text-secondary hover:text-text-primary transition-colors"
                          >
                            📋
                          </button>
                          <button
                            onClick={() => handleFavoriteToggle(hook.id)}
                            className="text-xs px-2 py-1 rounded bg-accent-glow text-accent"
                          >
                            ⭐
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-text-primary leading-relaxed">
                        {hook.text}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-accent-glow text-accent border border-accent/20">
                          {hook.style}
                        </span>
                        <span className="text-xs text-text-tertiary">
                          {hook.reason}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/HistoryDrawer.tsx
git commit -m "feat: add HistoryDrawer with history and favorites tabs"
```

---

### Task 14: Header Component & Main Page

**Files:**
- Create: `components/Header.tsx`
- Modify: `app/page.tsx` (replace existing content)

- [ ] **Step 1: Create components/Header.tsx**

```tsx
// components/Header.tsx

interface HeaderProps {
  onOpenHistory: () => void;
}

export default function Header({ onOpenHistory }: HeaderProps) {
  return (
    <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="text-xl">🪝</span>
        <h1 className="text-lg font-bold text-text-primary tracking-tight">
          AIHook<span className="text-accent">Lab</span>
        </h1>
      </div>
      <button
        onClick={onOpenHistory}
        className="rounded-lg px-3 py-1.5 text-sm font-medium text-text-secondary
                   hover:text-text-primary border border-border-card hover:border-border-hover
                   bg-bg-card transition-all duration-200"
      >
        📋 历史
      </button>
    </header>
  );
}
```

- [ ] **Step 2: Write app/page.tsx (the main page)**

```tsx
// app/page.tsx
"use client";

import { useState, useCallback, useRef } from "react";
import {
  Platform,
  ContentType,
  HookResult,
  GenerateResponse,
} from "@/lib/types";
import { saveGeneration, toggleFavorite, injectFavorites } from "@/lib/storage";
import Header from "@/components/Header";
import InputPanel from "@/components/InputPanel";
import HookGrid, { HookGridSkeleton } from "@/components/HookGrid";
import HistoryDrawer from "@/components/HistoryDrawer";
import ErrorAlert from "@/components/ErrorAlert";

type AppState = "idle" | "generating" | "success" | "error";

export default function Home() {
  const [appState, setAppState] = useState<AppState>("idle");
  const [hooks, setHooks] = useState<HookResult[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [errorType, setErrorType] = useState<"api-key" | "network" | "general">(
    "general"
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const handleFavoriteToggle = useCallback((hookId: string) => {
    setHooks((prev) =>
      prev.map((h) => {
        if (h.id === hookId) {
          const newFav = !h.isFavorited;
          toggleFavorite(hookId);
          return { ...h, isFavorited: newFav };
        }
        return h;
      })
    );
  }, []);

  const handleGenerate = useCallback(
    async (topic: string, platform: Platform, contentType: ContentType) => {
      // Abort any in-flight request
      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      setAppState("generating");
      setErrorMessage("");
      setHooks([]);

      try {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic, platform, contentType }),
          signal: controller.signal,
        });

        const data: GenerateResponse = await response.json();

        if (!data.success || !data.hooks) {
          setErrorMessage(data.error || "生成失败，请重试。");

          if (response.status === 401) {
            setErrorType("api-key");
          } else if (response.status === 502 || response.status === 504) {
            setErrorType("network");
          } else {
            setErrorType("general");
          }

          setAppState("error");
          return;
        }

        // Inject client-side IDs and favorites
        const hooksWithIds: HookResult[] = data.hooks.map((h) => ({
          ...h,
          id: crypto.randomUUID(),
        }));
        const hooksWithFavs = injectFavorites(hooksWithIds);

        setHooks(hooksWithFavs);
        setAppState("success");

        // Save to history
        saveGeneration({
          id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
          topic,
          platform,
          contentType,
          hooks: hooksWithFavs,
          createdAt: Date.now(),
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return; // silently ignore abort
        }

        // Check if it was a timeout from the client side (40s)
        setErrorMessage(
          "生成超时或网络异常。请检查网络连接后重试。"
        );
        setErrorType("network");
        setAppState("error");
      }
    },
    []
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header onOpenHistory={() => setDrawerOpen(true)} />

      <main className="flex-1 pb-20">
        {/* Hero / empty state */}
        {appState === "idle" && (
          <div className="flex flex-col items-center justify-center pt-16 sm:pt-24 pb-12 gap-4">
            <span className="text-5xl">🪝</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
              AIHook<span className="text-accent">Lab</span>
            </h2>
            <p className="text-text-secondary text-sm sm:text-base max-w-sm text-center">
              输入主题，AI 帮你生成 10 个不同风格的爆款开头，让内容创作不再从零开始
            </p>
          </div>
        )}

        {/* Error banner */}
        {appState === "error" && errorMessage && (
          <div className="max-w-2xl mx-auto px-4 mb-6">
            <ErrorAlert
              message={errorMessage}
              type={errorType}
              onDismiss={() => setAppState("idle")}
            />
          </div>
        )}

        {/* When success, show a mini heading */}
        {appState === "success" && hooks.length > 0 && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
            <p className="text-xs text-text-tertiary">
              生成完成 · {hooks.length} 条 Hook · 悬停卡片查看详情
            </p>
          </div>
        )}

        {/* Input Panel (always visible at top) */}
        <div className="mb-8">
          <InputPanel
            onGenerate={handleGenerate}
            isGenerating={appState === "generating"}
          />
        </div>

        {/* Results area */}
        {appState === "generating" && <HookGridSkeleton />}

        {appState === "success" && hooks.length > 0 && (
          <HookGrid hooks={hooks} onFavoriteToggle={handleFavoriteToggle} />
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-xs text-text-tertiary">
        AIHookLab · 让每一条内容都有一个爆款开头
      </footer>

      {/* History Drawer */}
      <HistoryDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        allHooks={hooks}
        onFavoriteToggle={handleFavoriteToggle}
      />
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add components/Header.tsx app/page.tsx
git commit -m "feat: add Header, main page with full state management"
```

---

### Task 15: Config Files & Project Polish

**Files:**
- Create: `.env.example`
- Create: `.gitignore` (if not already present)
- Create: `README.md`

- [ ] **Step 1: Create .env.example**

```env
# AIHookLab 环境变量配置
# 复制此文件为 .env.local 并填入你的实际配置

# API Key（必填）
AI_API_KEY=your_api_key_here

# API Base URL（选填，默认 OpenAI 官方地址）
AI_BASE_URL=https://api.openai.com/v1

# 模型名称（选填，默认 gpt-4o）
AI_MODEL=gpt-4o

# API Version（部分服务商需要，如 Azure OpenAI，选填）
# AI_API_VERSION=2024-02-15-preview
```

- [ ] **Step 2: Ensure .gitignore covers sensitive files**

Read existing `.gitignore` and ensure these lines exist:

```gitignore
# environment variables (contains API keys)
.env.local
.env

# dependencies
node_modules/

# build
.next/
```

- [ ] **Step 3: Create README.md**

```markdown
# 🪝 AIHookLab

AI 爆款开头生成器 — 输入主题，选择平台和内容类型，AI 一次生成 10 个不同风格的爆款开头 Hook。

## 功能

- 🔥 一键生成 10 条不同风格的爆款开头
- 🎯 支持 5 大平台：小红书、抖音、B站、YouTube、X
- 📦 覆盖 5 种内容类型：视频、图文、产品广告、教程、观点帖
- ⭐ 点击欲评分 + 推荐理由 + 风格标签
- 📋 一键复制、收藏
- 📝 历史记录自动保存（localStorage）

## 快速开始

### 1. 安装依赖

\`\`\`bash
npm install
\`\`\`

### 2. 配置 API Key

\`\`\`bash
cp .env.example .env.local
\`\`\`

编辑 `.env.local`，填入你的 API Key 和配置：

\`\`\`env
AI_API_KEY=sk-your-key-here
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o
\`\`\`

支持任何兼容 OpenAI 协议的模型服务，包括：
- OpenAI (GPT-4o, GPT-4.1)
- Anthropic Claude (via 兼容代理)
- DeepSeek
- 通义千问
- Moonshot
- 其他兼容服务/中转

### 3. 运行开发服务器

\`\`\`bash
npm run dev
\`\`\`

打开 [http://localhost:3000](http://localhost:3000)。

## 部署到 Vercel

1. 将项目推送到 GitHub
2. 在 Vercel 中导入仓库
3. 在 Settings → Environment Variables 中配置：
   - `AI_API_KEY`
   - `AI_BASE_URL`（可选）
   - `AI_MODEL`（可选）
4. 部署完成 ✅

## 技术栈

- Next.js 15 + TypeScript
- Tailwind CSS 4
- 零外部 UI 依赖
- API Key 服务端隔离，前端零暴露

## 隐私

- 无需登录，无需注册
- API Key 仅存储在服务端 `.env.local`
- 历史记录和收藏存储在浏览器 localStorage
- 不上传任何数据到第三方服务器（除了你配置的 LLM API）
```

- [ ] **Step 4: Commit**

```bash
git add .env.example .gitignore README.md
git commit -m "docs: add config templates and README"
```

---

### Task 16: Integration Verification

- [ ] **Step 1: Install dependencies and build check**

```bash
npm install
npm run build
```

Expected: Build succeeds with no TypeScript errors.

- [ ] **Step 2: Start dev server and verify page loads**

```bash
npm run dev
```

Open `http://localhost:3000` and verify:
- Page renders with dark theme
- Logo "AIHookLab" visible
- Input panel visible
- "历史" button visible
- No errors in browser console

- [ ] **Step 3: Test without API key**

Without `.env.local`:
- Enter a topic
- Select platform and content type
- Click "生成 10 个 Hook"
- Verify red error banner shows with API key configuration guide

- [ ] **Step 4: Create .env.local and test with real API**

```bash
cp .env.example .env.local
# Edit .env.local with real credentials
```

- Regenerate
- Verify 10 hook cards appear with stagger animation
- Verify star ratings render correctly
- Test copy button (text changes to "已复制 ✓")
- Test favorite button (toggles star state)
- Open history drawer → verify generation saved
- Switch to favorites tab → verify favorited hooks appear
- Close drawer via ESC and backdrop click

- [ ] **Step 5: Test responsive layout**

- Resize browser to tablet width (768px) → verify 3-column grid
- Resize to mobile width (<768px) → verify single column
- Open drawer on mobile → verify bottom sheet layout

- [ ] **Step 6: Test error states**

- Set invalid `AI_BASE_URL` in `.env.local` → verify network error alert
- Set invalid `AI_API_KEY` → verify auth error

- [ ] **Step 7: Final commit**

```bash
git add -A
git commit -m "chore: final verification and polish"
```
