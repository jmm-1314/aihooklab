// components/EmptyState.tsx

interface EmptyStateProps {
  icon: string;
  title: string;
  description?: string;
  size?: "sm" | "md";
}

export default function EmptyState({
  icon,
  title,
  description,
  size = "md",
}: EmptyStateProps) {
  const sizeClasses = {
    sm: "text-2xl py-6",
    md: "text-4xl py-12",
  };

  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${sizeClasses[size]}`}
    >
      <span className="mb-3 opacity-50">{icon}</span>
      <p className="text-text-secondary text-sm font-medium">{title}</p>
      {description && (
        <p className="text-text-tertiary text-xs mt-1.5 max-w-xs">
          {description}
        </p>
      )}
    </div>
  );
}
