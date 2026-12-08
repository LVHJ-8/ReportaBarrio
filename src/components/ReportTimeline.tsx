export function ReportTimeline({
  title,
  assignedLabel,
  pendingBgClass = "bg-surface-subtle",
}: {
  title: string;
  assignedLabel: string;
  pendingBgClass?: string;
}) {
  return (
    <section className="bg-surface border border-border rounded-md p-lg lg:p-xl shadow-sm flex flex-col gap-lg">
      <h2 className="font-title text-title-lg text-on-surface">{title}</h2>

      <ol className="flex flex-col">
        <li className="flex gap-md items-start">
          <div className="flex flex-col items-center">
            <span className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-sm" aria-hidden="true">
                check
              </span>
            </span>
            <span className="w-0.5 h-8 bg-primary" />
          </div>
          <div className="pb-md flex-1 flex items-baseline justify-between gap-sm">
            <span className="font-title text-title-md text-on-surface">Recibido</span>
            <span className="font-body text-body-md text-on-surface-variant tabular-nums">
              28/11/2026 · 09:15
            </span>
          </div>
        </li>

        <li className="flex gap-md items-start">
          <div className="flex flex-col items-center">
            <span className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-sm" aria-hidden="true">
                check
              </span>
            </span>
            <span className="w-0.5 h-8 bg-primary" />
          </div>
          <div className="pb-md flex-1 flex items-baseline justify-between gap-sm">
            <span className="font-title text-title-md text-on-surface">En revisión</span>
            <span className="font-body text-body-md text-on-surface-variant tabular-nums">
              28/11/2026 · 14:20
            </span>
          </div>
        </li>

        <li className="flex gap-md items-start">
          <div className="flex flex-col items-center">
            <span className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-sm" aria-hidden="true">
                check
              </span>
            </span>
            <span className="w-0.5 h-8 bg-accent" />
          </div>
          <div className="pb-md flex-1 flex items-baseline justify-between gap-sm">
            <span className="font-title text-title-md text-on-surface">{assignedLabel}</span>
            <span className="font-body text-body-md text-on-surface-variant tabular-nums shrink-0">
              29/11/2026 · 08:30
            </span>
          </div>
        </li>

        <li className="flex gap-md items-start">
          <div className="flex flex-col items-center">
            <span className="w-6 h-6 rounded-full bg-accent text-on-accent flex items-center justify-center shrink-0 ring-4 ring-accent-container">
              <span className="material-symbols-outlined text-sm" aria-hidden="true">
                engineering
              </span>
            </span>
            <span className="w-0.5 h-8 bg-border" />
          </div>
          <div className="pb-md flex-1 flex items-baseline justify-between gap-sm">
            <span className="font-title text-title-md text-on-surface">En proceso</span>
            <span className="font-body text-body-md text-on-surface-variant tabular-nums">
              30/11/2026 · 10:05
            </span>
          </div>
        </li>

        <li className="flex gap-md items-start">
          <div className="flex flex-col items-center">
            <span
              className={`w-6 h-6 rounded-full ${pendingBgClass} border border-border-strong text-on-surface-variant flex items-center justify-center shrink-0`}
            >
              <span className="material-symbols-outlined text-sm" aria-hidden="true">
                schedule
              </span>
            </span>
          </div>
          <div className="flex-1 flex items-baseline justify-between gap-sm">
            <span className="font-title text-title-md text-on-surface-variant">Resuelto</span>
            <span className="font-body text-body-md text-on-surface-variant">Pendiente</span>
          </div>
        </li>
      </ol>
    </section>
  );
}
