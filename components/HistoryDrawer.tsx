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
  allHooks: HookResult[];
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
        className="fixed z-50 bg-bg-root border-border-card
          right-0 top-0 bottom-0 w-full sm:w-[420px]
          border-l animate-drawer-desktop
          max-sm:left-0 max-sm:right-0 max-sm:top-auto max-sm:bottom-0 max-sm:h-[85vh]
          max-sm:rounded-t-2xl max-sm:border-t max-sm:border-l-0 max-sm:animate-drawer-mobile"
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
                  {favoriteHooks.map((hook) => (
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
