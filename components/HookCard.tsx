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
