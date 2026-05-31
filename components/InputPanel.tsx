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
