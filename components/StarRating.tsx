// components/StarRating.tsx

interface StarRatingProps {
  score: number; // 0.5–5.0
  size?: "sm" | "md" | "lg";
}

export default function StarRating({ score, size = "md" }: StarRatingProps) {
  const sizeClasses = {
    sm: "text-sm gap-0.5",
    md: "text-base gap-0.5",
    lg: "text-xl gap-1",
  };

  const stars: ("full" | "half" | "empty")[] = [];
  for (let i = 1; i <= 5; i++) {
    if (score >= i) {
      stars.push("full");
    } else if (score >= i - 0.5) {
      stars.push("half");
    } else {
      stars.push("empty");
    }
  }

  return (
    <div className={`flex items-center ${sizeClasses[size]}`} aria-label={`评分 ${score} / 5`}>
      {stars.map((star, i) => (
        <span key={i} className="relative inline-block">
          {star === "full" && (
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="currentColor"
              className="text-accent"
            >
              <path d="M8 1l1.88 5.104a.5.5 0 00.475.346H15.5l-4.245 3.085a.5.5 0 00-.182.559L12.953 15 8 11.916 3.047 15l1.88-4.906a.5.5 0 00-.182-.559L.5 6.45h5.145a.5.5 0 00.475-.346L8 1z" />
            </svg>
          )}
          {star === "half" && (
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              className="text-accent"
            >
              <defs>
                <linearGradient id={`half-${i}`}>
                  <stop offset="50%" stopColor="currentColor" />
                  <stop offset="50%" stopColor="transparent" />
                </linearGradient>
              </defs>
              <path
                d="M8 1l1.88 5.104a.5.5 0 00.475.346H15.5l-4.245 3.085a.5.5 0 00-.182.559L12.953 15 8 11.916 3.047 15l1.88-4.906a.5.5 0 00-.182-.559L.5 6.45h5.145a.5.5 0 00.475-.346L8 1z"
                fill={`url(#half-${i})`}
                stroke="currentColor"
                strokeWidth="0.5"
              />
            </svg>
          )}
          {star === "empty" && (
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              className="text-text-tertiary"
            >
              <path d="M8 1l1.88 5.104a.5.5 0 00.475.346H15.5l-4.245 3.085a.5.5 0 00-.182.559L12.953 15 8 11.916 3.047 15l1.88-4.906a.5.5 0 00-.182-.559L.5 6.45h5.145a.5.5 0 00.475-.346L8 1z" />
            </svg>
          )}
        </span>
      ))}
      <span className="ml-1.5 text-text-secondary text-sm font-medium">
        {score.toFixed(1)}
      </span>
    </div>
  );
}
