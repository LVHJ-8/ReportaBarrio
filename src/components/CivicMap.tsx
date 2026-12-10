"use client";

import dynamic from "next/dynamic";
import type { CivicMapProps } from "./LeafletMapInner";

export type { CivicMapPin, CivicMapProps } from "./LeafletMapInner";

const LeafletMapInner = dynamic(() => import("./LeafletMapInner"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-surface-subtle flex items-center justify-center">
      <span className="font-body text-body-md text-on-surface-variant">Cargando mapa…</span>
    </div>
  ),
});

export function CivicMap(props: CivicMapProps) {
  return <LeafletMapInner {...props} />;
}
