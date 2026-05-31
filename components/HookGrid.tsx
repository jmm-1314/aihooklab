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
