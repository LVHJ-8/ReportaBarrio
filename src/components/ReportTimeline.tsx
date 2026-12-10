import { REPORT_STATUSES, type ReportStatus, type TimelineEventRecord } from "@/domain/report";

function formatEventDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ReportTimeline({
  title,
  assignedLabel,
  pendingBgClass = "bg-surface-subtle",
  currentStatus = "En proceso",
  createdAtLabel = "Registrado",
  events = [],
}: {
  title: string;
  assignedLabel: string;
  pendingBgClass?: string;
  currentStatus?: ReportStatus;
  createdAtLabel?: string;
  events?: TimelineEventRecord[];
}) {
  const activeIndex = REPORT_STATUSES.indexOf(currentStatus);

  const steps: Array<{ status: ReportStatus; label: string; meta: string }> = [
    { status: "Recibido", label: "Recibido", meta: createdAtLabel },
    { status: "En revisión", label: "En revisión", meta: "Validación municipal" },
    { status: "Asignado", label: assignedLabel, meta: "Despacho operativo" },
    { status: "En proceso", label: "En proceso", meta: "Atención en campo" },
    { status: "Resuelto", label: "Resuelto", meta: "Cierre de incidencia" },
  ];

  return (
    <section className="bg-surface border border-border rounded-md p-lg lg:p-xl shadow-sm flex flex-col gap-lg">
      <h2 className="font-title text-title-lg text-on-surface">{title}</h2>

      <ol className="flex flex-col">
        {steps.map((step, index) => {
          const isCompleted =
            index < activeIndex || (currentStatus === "Resuelto" && index === activeIndex);
          const isCurrent = index === activeIndex && currentStatus !== "Resuelto";
          const isLast = index === steps.length - 1;
          const matchingEvent = [...events]
            .reverse()
            .find((ev) => ev.toStatus === step.status);

          const lineColor = isCompleted
            ? "bg-primary"
            : isCurrent
              ? "bg-accent"
              : "bg-border";

          const metaText = matchingEvent
            ? formatEventDate(matchingEvent.createdAt)
            : isCompleted || isCurrent
              ? step.meta
              : "Pendiente";

          return (
            <li key={step.status} className="flex gap-md items-start">
              <div className="flex flex-col items-center">
                {isCompleted ? (
                  <span className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-sm" aria-hidden="true">
                      check
                    </span>
                  </span>
                ) : isCurrent ? (
                  <span className="w-6 h-6 rounded-full bg-accent text-on-accent flex items-center justify-center shrink-0 ring-4 ring-accent-container">
                    <span className="material-symbols-outlined text-sm" aria-hidden="true">
                      engineering
                    </span>
                  </span>
                ) : (
                  <span
                    className={`w-6 h-6 rounded-full ${pendingBgClass} border border-border-strong text-on-surface-variant flex items-center justify-center shrink-0`}
                  >
                    <span className="material-symbols-outlined text-sm" aria-hidden="true">
                      schedule
                    </span>
                  </span>
                )}
                {!isLast && <span className={`w-0.5 h-8 ${lineColor}`} />}
              </div>

              <div
                className={`${isLast ? "" : "pb-md"} flex-1 flex flex-col gap-xs min-w-0`}
              >
                <div className="flex items-baseline justify-between gap-sm">
                  <span
                    className={`font-title text-title-md ${
                      isCompleted || isCurrent ? "text-on-surface" : "text-on-surface-variant"
                    }`}
                  >
                    {step.label}
                  </span>
                  <span className="font-body text-body-md text-on-surface-variant tabular-nums shrink-0">
                    {metaText}
                  </span>
                </div>
                {matchingEvent?.note && (
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    {matchingEvent.actorName}: {matchingEvent.note}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
