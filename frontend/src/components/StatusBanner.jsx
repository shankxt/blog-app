const TONE_STYLES = {
  error: {
    container: "border-danger/40 bg-danger/5 text-ink",
    badge: "text-danger",
    label: "Error",
  },
  success: {
    container: "border-success/40 bg-success/5 text-ink",
    badge: "text-success",
    label: "Success",
  },
  warning: {
    container: "border-warning/40 bg-warning/5 text-ink",
    badge: "text-warning",
    label: "Notice",
  },
  info: {
    container: "border-hairline bg-subtle text-ink",
    badge: "text-muted",
    label: "Info",
  },
};

function StatusIcon({ tone }) {
  if (tone === "success") {
    return (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
          clipRule="evenodd"
        />
      </svg>
    );
  }
  if (tone === "error" || tone === "warning") {
    return (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 6a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 6zm0 9a1 1 0 100-2 1 1 0 000 2z"
          clipRule="evenodd"
        />
      </svg>
    );
  }
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export default function StatusBanner({
  tone = "info",
  message,
  onRetry,
  onDismiss,
  className = "",
}) {
  if (!message) return null;
  const style = TONE_STYLES[tone] || TONE_STYLES.info;
  const role = tone === "error" ? "alert" : "status";

  return (
    <div
      role={role}
      aria-live={tone === "error" ? "assertive" : "polite"}
      className={`border px-4 py-3 text-sm ${style.container} ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className={`mt-0.5 ${style.badge}`}>
            <StatusIcon tone={tone} />
          </span>
          <div>
            <span className={`mr-1.5 font-mono text-xs font-medium uppercase tracking-wider ${style.badge}`}>
              {style.label}:
            </span>
            <span>{message}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="border border-hairline bg-surface px-3 py-1 text-xs font-medium text-ink hover:border-ink"
            >
              Retry
            </button>
          )}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss message"
              className="px-2 py-1 text-xs font-medium text-muted hover:text-ink"
            >
              Dismiss
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
