import type { ReportPriority, ReportStatus } from "@/lib/mockData";

const STATUS_STYLE: Record<ReportStatus, { container: string; dot: string }> = {
  Recibido: {
    container: "bg-recibido-container text-on-recibido-container",
    dot: "bg-recibido",
  },
  "En revisión": {
    container: "bg-warning-container text-on-warning-container",
    dot: "bg-warning",
  },
  Asignado: {
    container: "bg-primary-container text-on-primary-container",
    dot: "bg-primary",
  },
  "En proceso": {
    container: "bg-accent-container text-on-accent-container",
    dot: "bg-accent",
  },
  Resuelto: {
    container: "bg-success-container text-on-success-container",
    dot: "bg-success",
  },
};

const PRIORITY_STYLE: Record<ReportPriority, { container: string; dot: string }> = {
  Urgente: {
    container: "bg-error-container text-on-error-container",
    dot: "bg-error",
  },
  Normal: {
    container: "bg-primary-container text-on-primary-container",
    dot: "bg-primary",
  },
  Baja: {
    container: "bg-recibido-container text-on-recibido-container",
    dot: "bg-recibido",
  },
};

export function StatusChip({
  status,
  size = "sm",
  padding = "md",
}: {
  status: ReportStatus;
  size?: "sm" | "md";
  padding?: "sm" | "md";
}) {
  const style = STATUS_STYLE[status];
  const padClass = padding === "sm" ? "px-sm py-xs" : "px-md py-xs";
  const textClass = size === "md" ? "text-label-md" : "text-label-sm";

  return (
    <span
      className={`inline-flex items-center gap-xs whitespace-nowrap ${style.container} rounded-full ${padClass}`}
    >
      <span className={`w-2 h-2 rounded-full ${style.dot}`} aria-hidden="true" />
      <span className={`font-label ${textClass}`}>{status}</span>
    </span>
  );
}

export function PriorityChip({
  priority,
  withDot = false,
  withIcon = false,
}: {
  priority: ReportPriority;
  withDot?: boolean;
  withIcon?: boolean;
}) {
  const style = PRIORITY_STYLE[priority];

  return (
    <span
      className={`inline-flex items-center gap-xs whitespace-nowrap ${style.container} rounded-full px-md py-xs`}
    >
      {withIcon && (
        <span
          className="material-symbols-outlined text-sm text-error material-symbols-filled"
          aria-hidden="true"
        >
          priority_high
        </span>
      )}
      {withDot && <span className={`w-2 h-2 rounded-full ${style.dot}`} aria-hidden="true" />}
      <span className="font-label text-label-sm">{priority}</span>
    </span>
  );
}
