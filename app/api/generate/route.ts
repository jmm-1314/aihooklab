// app/api/generate/route.ts
import { NextResponse } from "next/server";
import {
  GenerateRequest,
  GenerateResponse,
  ApiGenerateResponse,
  ApiHookItem,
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
            content: `主题：${topic.trim()}\n平台：${platformLabel}\n内容类型：${contentTypeLabel}\n请生成10个不同风格的爆款开头hook，以JSON格式返回。`,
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

    // 7. Validate structure — handle both { hooks: [...] } and plain [...]
    let rawHooks: ApiHookItem[];
    if (Array.isArray(parsed)) {
      rawHooks = parsed;
    } else if (parsed.hooks && Array.isArray(parsed.hooks)) {
      rawHooks = parsed.hooks;
    } else {
      console.error("Model returned unexpected structure:", JSON.stringify(parsed).slice(0, 500));
      return NextResponse.json(
        {
          success: false,
          error: `模型返回数据不完整，请重试。原始返回: ${JSON.stringify(parsed).slice(0, 200)}`,
        } satisfies GenerateResponse,
        { status: 502 }
      );
    }

    if (rawHooks.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "模型返回数据为空，请重试。",
        } satisfies GenerateResponse,
        { status: 502 }
      );
    }


    // 8. Normalize: ensure exactly 10 hooks, clamp scores
    const normalizedHooks = rawHooks.slice(0, 10).map((h) => ({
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
