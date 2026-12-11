"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CivicMap, type CivicMapPin } from "@/components/CivicMap";
import { MobileBottomNav, type NavTabItem } from "@/components/MobileBottomNav";
import { StatusChip } from "@/components/StatusChip";
import { getZoneFilterOptions, type ReportRecord } from "@/domain/report";
import { DEFAULT_MAP_CENTER, resolveSafeCoordinates } from "@/lib/maps/mapConfig";

const CATEGORIES = [
  { label: "Todos", types: null },
  { label: "Baches", types: ["Bache"] },
  { label: "Luminarias", types: ["Luminaria"] },
  { label: "Desagües", types: ["Desagüe"] },
] as const;

export function MobileReportMap({
  navItems,
  navAriaLabel = "Navegación principal",
  detailBasePath,
  reports = [],
  loading = false,
  emptyMessage = "No hay reportes registrados en el mapa.",
}: {
  navItems: NavTabItem[];
  navAriaLabel?: string;
  detailBasePath: string;
  reports?: ReportRecord[];
  loading?: boolean;
  emptyMessage?: string;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("Todos");
  const [selectedZone, setSelectedZone] = useState<string>("todas");
  const [selectedId, setSelectedId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [customCenter, setCustomCenter] = useState<[number, number] | null>(null);

  const zoneOptions = useMemo(() => getZoneFilterOptions(reports), [reports]);

  const visibleReports = useMemo(() => {
    const categoryRule = CATEGORIES.find((c) => c.label === selectedCategory);
    const q = searchQuery.trim().toLowerCase();

    return reports.filter((item) => {
      const matchCategory =
        !categoryRule?.types || (categoryRule.types as readonly string[]).includes(item.type);
      const matchZone = selectedZone === "todas" || item.location.zone === selectedZone;
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.address.toLowerCase().includes(q) ||
        item.location.zone.toLowerCase().includes(q);
      return matchCategory && matchZone && matchSearch;
    });
  }, [reports, searchQuery, selectedCategory, selectedZone]);

  const selectedReport =
    visibleReports.find((r) => r.id === selectedId) ??
    visibleReports[0] ??
    null;

  const pins: CivicMapPin[] = useMemo(
    () =>
      visibleReports.map((item) => ({
        id: item.id,
        lat: item.location.lat,
        lng: item.location.lng,
        status: item.status,
        type: item.type,
        title: item.title,
      })),
    [visibleReports]
  );

  const mapCenter: [number, number] = customCenter
    ? customCenter
    : selectedReport
      ? resolveSafeCoordinates(selectedReport.location.lat, selectedReport.location.lng)
      : DEFAULT_MAP_CENTER;

  function handleLocateUser() {
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCustomCenter([pos.coords.latitude, pos.coords.longitude]);
        },
        () => {
          setCustomCenter(null);
          setSelectedId(reports[0]?.id ?? "");
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
      return;
    }
    setCustomCenter(null);
    setSelectedId(reports[0]?.id ?? "");
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto relative overflow-hidden">
      <main className="flex-1 relative min-h-[680px] bg-surface-subtle overflow-hidden">
        <CivicMap
          className="absolute inset-0 w-full h-full"
          center={mapCenter}
          pins={pins}
          selectedPinId={selectedReport?.id}
          onSelectPin={(id) => {
            setCustomCenter(null);
            setSelectedId(id);
          }}
          showZoomControl={false}
        />

        <header className="relative z-20 px-lg pt-lg flex flex-col gap-md pointer-events-none">
          <label className="pointer-events-auto w-full bg-surface border border-border rounded-md shadow-md px-lg py-md flex items-center gap-sm">
            <span
              className="material-symbols-outlined text-xl text-on-surface-variant shrink-0"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar dirección"
              aria-label="Buscar dirección"
              className="w-full bg-transparent border-0 p-0 text-on-surface placeholder:text-on-surface-variant font-body text-body-lg focus:ring-0 focus:outline-none"
            />
          </label>

          <div
            className="pointer-events-auto flex items-center gap-sm overflow-x-auto pb-xs"
            role="group"
            aria-label="Filtrar reportes en mapa"
          >
            {CATEGORIES.map((cat) => {
              const pressed = selectedCategory === cat.label;
              return (
                <button
                  key={cat.label}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => setSelectedCategory(cat.label)}
                  className={`shrink-0 inline-flex items-center gap-xs rounded-full px-lg py-sm shadow-sm transition-colors duration-state-change ${
                    pressed
                      ? "bg-primary text-on-primary"
                      : "bg-surface text-on-surface border border-border hover:bg-surface-subtle"
                  }`}
                >
                  <span className="font-label text-label-md">{cat.label}</span>
                </button>
              );
            })}
          </div>

          <label className="pointer-events-auto flex items-center justify-between gap-sm bg-surface border border-border rounded-md shadow-sm px-md py-xs">
            <span className="font-label text-label-sm text-on-surface-variant shrink-0">
              Distrito:
            </span>
            <select
              aria-label="Filtrar mapa por distrito o zona"
              value={selectedZone}
              onChange={(e) => {
                setCustomCenter(null);
                setSelectedZone(e.target.value);
              }}
              className="flex-1 bg-transparent border-0 py-xs font-label text-label-sm text-primary text-right focus:ring-0 focus:outline-none"
            >
              <option value="todas">Todas las zonas</option>
              {zoneOptions.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </label>
        </header>

        <div className="absolute bottom-lg left-lg right-lg z-20 flex flex-col gap-md pointer-events-none">
          <div className="flex justify-end">
            <button
              type="button"
              aria-label="Mi ubicación"
              onClick={handleLocateUser}
              className="pointer-events-auto inline-flex items-center justify-center w-12 h-12 rounded-full bg-surface text-on-surface border border-border shadow-md hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                my_location
              </span>
            </button>
          </div>

          {loading ? (
            <div className="pointer-events-auto bg-surface border border-border rounded-md p-lg shadow-lg text-center">
              <p className="font-body text-body-md text-on-surface-variant">
                Cargando reportes del mapa…
              </p>
            </div>
          ) : selectedReport ? (
            <article className="pointer-events-auto bg-surface border border-border rounded-md p-lg shadow-lg flex flex-col gap-md">
              <div className="flex items-start gap-md">
                {selectedReport.beforeImageUrl ? (
                  <img
                    src={selectedReport.beforeImageUrl}
                    alt={selectedReport.title}
                    className="w-20 h-20 rounded-md object-cover shrink-0 border border-border"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-md bg-primary-container text-primary flex items-center justify-center shrink-0 border border-border">
                    <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                      photo_camera
                    </span>
                  </div>
                )}
                <div className="flex-1 min-w-0 flex flex-col gap-xs">
                  <div className="flex items-center justify-between gap-sm">
                    <StatusChip status={selectedReport.status} />
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {selectedReport.code}
                    </span>
                  </div>

                  <h2 className="font-title text-title-md text-on-surface text-pretty">
                    {selectedReport.title}
                  </h2>

                  <p className="font-label text-label-sm text-primary flex items-center gap-xs">
                    <span className="material-symbols-outlined text-sm" aria-hidden="true">
                      location_on
                    </span>
                    <span className="truncate">{selectedReport.location.zone}</span>
                  </p>
                </div>
              </div>

              <Link
                href={`${detailBasePath}/${selectedReport.id}`}
                className="w-full inline-flex items-center justify-center gap-sm bg-primary text-on-primary rounded-xl px-xl py-md shadow-sm hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-opacity duration-state-change"
              >
                <span className="font-label text-label-lg">Ver detalle</span>
              </Link>
            </article>
          ) : (
            <div className="pointer-events-auto bg-surface border border-border rounded-md p-lg shadow-lg text-center">
              <p className="font-body text-body-md text-on-surface-variant">{emptyMessage}</p>
            </div>
          )}
        </div>
      </main>

      <MobileBottomNav items={navItems} ariaLabel={navAriaLabel} />
    </div>
  );
}
