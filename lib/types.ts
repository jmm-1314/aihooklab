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
