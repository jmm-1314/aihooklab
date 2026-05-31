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
