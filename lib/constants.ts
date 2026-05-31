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
你的任务是根据用户给定的主题、平台和内容类型，生成10个不同风格的爆款开头hook。你必须始终以JSON格式输出。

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
