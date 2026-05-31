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

```bash
npm install
```

### 2. 配置 API Key

```bash
cp .env.example .env.local
```

编辑 `.env.local`，填入你的 API Key 和配置：

```env
AI_API_KEY=sk-your-key-here
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o
```

支持任何兼容 OpenAI 协议的模型服务，包括：
- OpenAI (GPT-4o, GPT-4.1)
- Anthropic Claude (via 兼容代理)
- DeepSeek
- 通义千问
- Moonshot
- 其他兼容服务/中转

### 3. 运行开发服务器

```bash
npm run dev
```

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

- Next.js + TypeScript
- Tailwind CSS 4
- 零外部 UI 依赖
- API Key 服务端隔离，前端零暴露

## 隐私

- 无需登录，无需注册
- API Key 仅存储在服务端 `.env.local`
- 历史记录和收藏存储在浏览器 localStorage
- 不上传任何数据到第三方服务器（除了你配置的 LLM API）
