// components/Header.tsx

interface HeaderProps {
  onOpenHistory: () => void;
}

export default function Header({ onOpenHistory }: HeaderProps) {
  return (
    <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="text-xl">🪝</span>
        <h1 className="text-lg font-bold text-text-primary tracking-tight">
          AIHook<span className="text-accent">Lab</span>
        </h1>
      </div>
      <button
        onClick={onOpenHistory}
        className="rounded-lg px-3 py-1.5 text-sm font-medium text-text-secondary
                   hover:text-text-primary border border-border-card hover:border-border-hover
                   bg-bg-card transition-all duration-200"
      >
        📋 历史
      </button>
    </header>
  );
}
