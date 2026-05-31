# AIHookLab — 产品 & 技术设计方案

> 日期：2026-05-31
> 状态：已确认，待实现

---

## 1. 产品概述

AIHookLab 是一个 AI 文案生成工具。用户输入主题、选择平台和内容类型，AI 一次生成 10 条不同风格的爆款开头 hook。每条结果包含 hook 文案、风格标签、点击欲评分（星级）、推荐理由。

### 核心用户流程

```
打开页面 → 输入主题 → 选择平台 → 选择内容类型
    → 点击"生成10个Hook" → 等待骨架屏 → 卡片依次弹出
    → 浏览结果 → 复制单条 / 收藏单条 / 查看历史
```

### 不做的功能

- 不做登录/注册
- 不做数据库/后端持久化
- 不做分享/导出
- 不做多语言
- 不做 SEO（单页工具，无需）

---

## 2. 技术架构

### 2.1 整体架构

```
┌─────────────────────────────────────────────────────┐
│                    浏览器 (Client)                     │
│  ┌───────────┐ ┌──────────┐ ┌─────────────────────┐ │
│  │ InputPanel │ │ HookCard  │ │ HistoryDrawer       │ │
│  └─────┬─────┘ │  (x10)    │ │ (读取 localStorage)  │ │
│        │       └──────────┘ └─────────────────────┘ │
│        │ fetch("/api/generate")                      │
└────────┼────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────┐
│                Next.js Server (Vercel)                │
│  ┌──────────────────────────────────────────────┐    │
│  │  POST /api/generate (route.ts)                │    │
│  │  1. 读取 process.env.AI_API_KEY               │    │
│  │  2. 构造 system + user prompt                 │    │
│  │  3. fetch(BASE_URL/chat/completions)           │    │
│  │  4. 解析 JSON，注入 client-id，返回           │    │
│  └──────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────┐
│              大模型 API (第三方，兼容 OpenAI 协议)      │
│  - 默认: DeepSeek / 通义千问 / Moonshot 等            │
│  - 通过 .env.local 中的 BASE_URL + KEY + MODEL 配置   │
└─────────────────────────────────────────────────────┘
```

### 2.2 技术栈

| 层级 | 选型 |
|------|------|
| 框架 | Next.js 15 (App Router) |
| 语言 | TypeScript 5 |
| 样式 | Tailwind CSS 4 |
| 字体 | Inter (正文) + JetBrains Mono (可选) |
| 运行时 | React 19 |
| 部署 | Vercel |
| 存储 | 浏览器 localStorage |
| 依赖 | **零外部依赖**（无 UI 库、无图标库、无动画库） |

### 2.3 路由设计

| 路由 | 方法 | 说明 |
|------|------|------|
| `GET /` | GET | 单页应用入口，所有 UI |
| `POST /api/generate` | POST | LLM 调用代理，返回 10 个 hook |

仅此两个路由。历史、收藏均为客户端本地管理。

---

## 3. 数据模型

### 3.1 TypeScript 类型

```typescript
// 平台枚举
type Platform = "xiaohongshu" | "douyin" | "bilibili" | "youtube" | "x";
// 显示名映射：小红书、抖音、B站、YouTube、X

// 内容类型枚举
type ContentType = "video" | "image_text" | "product_ad" | "tutorial" | "opinion";
// 显示名映射：视频、图文、产品广告、教程、观点帖

// API 请求
interface GenerateRequest {
  topic: string;
  platform: Platform;
  contentType: ContentType;
}

// 单条 Hook 结果
interface HookResult {
  id: string;              // 客户端生成，crypto.randomUUID()
  text: string;            // hook 文案，15-50字
  style: string;           // AI 生成风格标签，2-4字
  score: number;           // 点击欲评分 0.5-5.0，步进 0.5
  reason: string;          // 推荐理由，1-2句话
  isFavorited?: boolean;   // 前端注入，来自 localStorage
}

// 完整生成记录
interface GenerationRecord {
  id: string;              // 时间戳生成
  topic: string;
  platform: Platform;
  contentType: ContentType;
  hooks: HookResult[];     // 固定 10 条
  createdAt: number;       // Date.now()
}

// API 响应
interface GenerateResponse {
  success: boolean;
  hooks?: HookResult[];
  error?: string;
}
```

### 3.2 localStorage 结构

```
Key: "aihooklab-history"   → GenerationRecord[] (最多 50 组，先进先出)
Key: "aihooklab-favorites" → string[] (收藏的 HookResult.id 集合)
```

### 3.3 关键设计决策

- `HookResult.id` 由客户端生成，不依赖 AI 返回的稳定性，确保收藏标识可靠
- `isFavorited` 不存储在历史记录中，渲染时实时从收藏集合反查注入
- 历史上限 50 组是为了防止 localStorage 撑满（每组约 5KB，总计 < 250KB）

---

## 4. UI/UX 设计

### 4.1 设计语言

**参考：Stripe / Linear 暗色科技风**

- 深色背景为主，微妙光效点缀
- 细线条边框（1px，半透明白色）
- 悬停状态：上浮 + 边框变亮 + 光晕
- 单一强调色（琥珀金 `#F59E0B`），用于星级和 CTA
- 大量留白，克制的信息密度
- 零粗重阴影，用 border 和 backdrop-blur 区分层级

### 4.2 色彩系统

```
背景:
  bg-root:      #0A0A0B
  bg-card:      #111113
  bg-hover:     #1A1A1D

边框:
  border-card:  rgba(255,255,255,0.06)
  border-hover: rgba(255,255,255,0.12)
  border-focus: rgba(255,255,255,0.20)

文字:
  text-primary:   #F1F1F3
  text-secondary: #A1A1A6
  text-tertiary:  #6F6F73

强调:
  accent:        #F59E0B
  accent-glow:   rgba(245,158,11,0.15)
```

### 4.3 组件树

```
App (page.tsx)
├── Header
│   ├── Logo "AIHookLab"
│   └── HistoryButton (打开 HistoryDrawer)
├── InputPanel
│   ├── TopicInput (text input + 字符计数)
│   ├── PlatformSelector (5个 chip 按钮)
│   ├── ContentTypeSelector (5个 chip 按钮)
│   └── GenerateButton (CTA)
├── HookGrid
│   └── HookCard × 10
│       ├── StarRating (0.5-5.0 星)
│       ├── HookText (主文案)
│       ├── StyleBadge (风格标签 chip)
│       ├── ReasonText (推荐理由)
│       ├── CopyButton
│       └── FavoriteButton
├── HistoryDrawer (侧边滑出 / 移动端底部 Sheet)
│   ├── Tab: 历史记录
│   │   └── HistoryItem × N
│   │       ├── 日期 + 主题摘要
│   │       ├── 平台 + 类型标签
│   │       └── 点击查看详情 (展开显示10条)
│   └── Tab: 收藏
│       └── FavoriteItem × N (单条 hook)
├── ErrorAlert (条件渲染)
│   ├── 无 API Key 警告
│   ├── API 调用失败
│   └── 网络超时
└── EmptyState (初始 / 无历史 / 无收藏)
```

### 4.4 响应式策略

| 断点 | 布局 |
|------|------|
| Desktop (≥1024px) | 5列卡片网格，最大宽度 1280px 居中 |
| Tablet (768-1023px) | 3列卡片网格，适当缩小间距 |
| Mobile (<768px) | 单列滚动，Drawer → 底部 Sheet |

### 4.5 交互细节

- **生成中**：卡片区显示 shimmer 骨架屏，GenerateButton 变为 loading spinner
- **生成完成**：卡片依次弹出（stagger animation），每张延迟 80ms
- **复制**：点击复制按钮 → 文字变化为 "已复制 ✓" → 2 秒后恢复
- **收藏**：点击星标 → 填充动画 → 星标变金色，再次点击取消
- **历史抽屉**：点击遮罩或 ESC 关闭
- **平台/类型选择器**：多选变单选（同一时间只能选一个平台 + 一个类型）

### 4.6 空状态 & 错误状态

| 状态 | UI 呈现 |
|------|---------|
| 初始（未生成） | 居中品牌 Logo + "输入主题，AI 帮你生成10个爆款开头" + 输入区 |
| 生成中 | 6-10 个卡片骨架屏 shimmer 动画 |
| 无 API Key | 顶部红色横幅："请先配置 API Key" + 配置说明 + `.env.example` 引用 |
| API 网络错误 | 卡片区顶部 ErrorAlert："无法连接到模型服务，请检查网络或 BASE_URL" |
| API 返回异常 | ErrorAlert + "模型返回异常，请重试" |
| 历史为空 | 抽屉内空状态插画 + "还没有生成记录" |
| 收藏为空 | 收藏 Tab 内空状态插画 + "看到喜欢的 Hook 就点个星标吧" |

---

## 5. Prompt 工程

### 5.1 System Prompt

```
你是一个顶尖社交媒体内容策略师，精通各大平台的爆款内容规律。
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

请确保每条hook都精准适配目标平台的语言习惯和内容类型的传播规律。
```

### 5.2 API 调用参数

```typescript
const response = await fetch(`${BASE_URL}/chat/completions`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${API_KEY}`,
  },
  body: JSON.stringify({
    model: MODEL,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `主题：${topic}\n平台：${platformLabel}\n内容类型：${contentTypeLabel}\n请生成10个不同风格的爆款开头hook。`
      }
    ],
    response_format: { type: "json_object" },
    temperature: 0.9,
    max_tokens: 4096,
  }),
  signal: AbortSignal.timeout(30_000),
});
```

### 5.3 期望的 JSON 返回结构

```json
{
  "hooks": [
    {
      "text": "如果你还在用传统方法学英语，那你已经被90%的人甩在后面了",
      "style": "焦虑冲击型",
      "score": 4.5,
      "reason": "制造认知落差和紧迫感，精准触发学习者的不安情绪"
    }
    // ... ×10
  ]
}
```

---

## 6. 安全 & 错误处理

### 6.1 API Key 隔离

```
.env.local (本地开发，git ignored)
  ↓ process.env  (仅服务端可读)
route.ts        (唯一读取点)
  ↓ 不返回给前端
前端永远不知道 API Key
```

### 6.2 错误分层

| 层级 | 场景 | HTTP 状态码 | 前端显示 |
|------|------|------------|---------|
| 客户端校验 | topic 为空 | — | 输入框抖动 + "先写个主题吧" |
| 服务端环境 | API_KEY 未配置 | 401 | 红色横幅 + 配置引导 |
| 服务端网络 | fetch 超时 30s | 504 | "连接模型服务超时，请检查 BASE_URL 或重试" |
| 服务端网络 | fetch 网络错误 | 502 | "无法连接模型服务，请检查网络" |
| 服务端响应 | 401/403 | 502 | "API Key 无效或已过期" |
| 服务端响应 | 429 | 502 | "请求太频繁，稍后再试" |
| 服务端响应 | 非 JSON 返回 | 502 | "模型返回格式异常，请重试" |
| 前端超时 | fetch 40s 无响应 | — | "生成超时，请重试" |

### 6.3 文件安全

```gitignore
.env.local        # 核心：API Key 绝不提交
.env
node_modules/
.next/
```

`.env.example` 提交到 Git，内容不含真实密钥：
```env
AI_API_KEY=your_api_key_here
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o
```

---

## 7. 部署

### 7.1 Vercel 部署步骤

1. 项目推送到 GitHub 仓库
2. Vercel 导入仓库，自动识别 Next.js 框架
3. 配置 Environment Variables（Settings → Environment Variables）：
   - `AI_API_KEY`
   - `AI_BASE_URL`
   - `AI_MODEL`
4. 部署完成，环境变量自动注入服务端
5. 可选：绑定自定义域名

### 7.2 性能预期

| 指标 | 目标 |
|------|------|
| 首屏加载 (LCP) | < 1.5s（纯静态内容 + 字体） |
| API 调用延迟 | 3-15s（取决于模型服务商） |
| Vercel 冷启动 | < 500ms（极简函数体） |
| 客户端交互延迟 | < 50ms（零网络请求，全本地状态） |
| localStorage 读写 | 同步、瞬时 |

---

## 8. 文件结构

```
aihooklab/
├── app/
│   ├── page.tsx                  # 主页面（单页应用）
│   ├── layout.tsx                # 根布局（暗色主题 + 字体）
│   ├── globals.css               # Tailwind + 自定义主题
│   └── api/
│       └── generate/
│           └── route.ts          # POST /api/generate
├── components/
│   ├── Header.tsx
│   ├── InputPanel.tsx
│   ├── HookCard.tsx
│   ├── HookGrid.tsx
│   ├── HistoryDrawer.tsx
│   ├── StarRating.tsx
│   ├── ErrorAlert.tsx
│   └── EmptyState.tsx
├── lib/
│   ├── types.ts                  # 所有 TypeScript 类型
│   ├── storage.ts                # localStorage 读写封装
│   └── constants.ts              # 平台/类型映射、提示文案
├── public/
│   └── favicon.ico
├── .env.local                    # API 配置（git ignored）
├── .env.example                  # 配置模板（提交到 git）
├── .gitignore
├── package.json
├── tsconfig.json
├── next.config.ts
└── README.md
```

---

## 9. 待决策 / 后续迭代

| 项目 | 优先级 | 备注 |
|------|--------|------|
| 生成后允许"重新生成某一条hook" | P2 | 单条替换，保持其他9条不变 |
| 复制时一键复制全部10条 | P2 | 增加"批量复制"按钮 |
| 深色/浅色模式切换 | P3 | 初期仅暗色 |
| Favicon & OG 图片 | P1 部署前 | 品牌基本物料 |
| README.md | P1 部署前 | 项目说明 + 配置指南 |
