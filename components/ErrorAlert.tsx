// components/ErrorAlert.tsx

interface ErrorAlertProps {
  message: string;
  type?: "api-key" | "network" | "general";
  onDismiss?: () => void;
}

export default function ErrorAlert({
  message,
  type = "general",
  onDismiss,
}: ErrorAlertProps) {
  const icons: Record<string, string> = {
    "api-key": "🔑",
    network: "🌐",
    general: "⚠️",
  };

  return (
    <div className="w-full max-w-2xl mx-auto rounded-xl border border-red-500/20 bg-error-bg p-4 flex items-start gap-3">
      <span className="text-lg flex-shrink-0 mt-0.5">{icons[type]}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-red-400 font-medium whitespace-pre-line">
          {message}
        </p>
        {type === "api-key" && (
          <div className="mt-3 p-3 rounded-lg bg-bg-card border border-border-card">
            <p className="text-xs text-text-tertiary mb-2">
              配置步骤：
            </p>
            <ol className="text-xs text-text-secondary space-y-1 list-decimal list-inside">
              <li>复制 .env.example 为 .env.local</li>
              <li>填入你的 API Key、Base URL 和模型名称</li>
              <li>重启开发服务器</li>
            </ol>
            <p className="text-xs text-text-tertiary mt-2">
              .env.example 文件位于项目根目录，参考其格式配置即可。
            </p>
          </div>
        )}
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="flex-shrink-0 text-text-tertiary hover:text-text-secondary transition-colors text-sm"
          aria-label="关闭"
        >
          ✕
        </button>
      )}
    </div>
  );
}
