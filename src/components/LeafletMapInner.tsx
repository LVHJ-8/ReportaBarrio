"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { ReportStatus, ReportType } from "@/domain/report";
import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  resolveSafeCoordinates,
  STATUS_HEX_COLOR,
  TYPE_GLYPH,
} from "@/lib/maps/mapConfig";

export interface CivicMapPin {
  id: string;
  lat: number;
  lng: number;
  status: ReportStatus;
  type: ReportType;
  title: string;
}

export interface CivicMapProps {
  className?: string;
  center?: [number, number];
  zoom?: number;
  pins?: CivicMapPin[];
  selectedPinId?: string;
  onSelectPin?: (id: string) => void;
  pickerCoords?: [number, number];
  onPickLocation?: (coords: { lat: number; lng: number }) => void;
  heatmapEnabled?: boolean;
  interactive?: boolean;
  showZoomControl?: boolean;
}

function createPinIcon(pin: CivicMapPin, isSelected: boolean): L.DivIcon {
  const color = STATUS_HEX_COLOR[pin.status] ?? "#1E5AA8";
  const glyph = pin.status === "Resuelto" ? "check" : TYPE_GLYPH[pin.type] ?? "location_on";
  const size = isSelected ? 42 : 34;
  const fontSize = isSelected ? 20 : 17;
  const ring = isSelected ? "box-shadow: 0 0 0 4px rgba(30,90,168,0.28), 0 6px 14px rgba(15,23,42,0.25);" : "box-shadow: 0 3px 8px rgba(15,23,42,0.22);";
  const textColor = pin.status === "En proceso" || pin.status === "En revisión" ? "#1F2937" : "#FFFFFF";

  return L.divIcon({
    className: "civic-map-pin-wrapper",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};color:${textColor};border:2px solid #FFFFFF;display:flex;align-items:center;justify-content:center;transition:transform 120ms ease-out;${ring}"><span class="material-symbols-outlined" style="font-size:${fontSize}px;line-height:1;">${glyph}</span></div>`,
  });
}

function createPickerIcon(): L.DivIcon {
  return L.divIcon({
    className: "civic-map-picker-wrapper",
    iconSize: [40, 40],
    iconAnchor: [20, 36],
    html: `<div style="width:40px;height:40px;border-radius:9999px;background:#FFFFFF;border:2px solid #1E5AA8;box-shadow:0 6px 14px rgba(15,23,42,0.25);display:flex;align-items:center;justify-content:center;color:#F28C28;"><span class="material-symbols-outlined material-symbols-filled" style="font-size:24px;line-height:1;">location_on</span></div>`,
  });
}

export default function LeafletMapInner({
  className = "w-full h-full",
  center = DEFAULT_MAP_CENTER,
  zoom = DEFAULT_MAP_ZOOM,
  pins = [],
  selectedPinId,
  onSelectPin,
  pickerCoords,
  onPickLocation,
  heatmapEnabled = false,
  interactive = true,
  showZoomControl = true,
}: CivicMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const pickerMarkerRef = useRef<L.Marker | null>(null);
  const onSelectPinRef = useRef(onSelectPin);
  const onPickLocationRef = useRef(onPickLocation);

  onSelectPinRef.current = onSelectPin;
  onPickLocationRef.current = onPickLocation;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const initialCenter = resolveSafeCoordinates(center[0], center[1]);
    const map = L.map(el, {
      center: initialCenter,
      zoom,
      zoomControl: showZoomControl && interactive,
      dragging: interactive,
      touchZoom: interactive,
      doubleClickZoom: interactive,
      boxZoom: interactive,
      keyboard: interactive,
      scrollWheelZoom: interactive && showZoomControl,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    map.on("click", (event: L.LeafletMouseEvent) => {
      if (!onPickLocationRef.current) return;
      const lat = Number(event.latlng.lat.toFixed(5));
      const lng = Number(event.latlng.lng.toFixed(5));
      onPickLocationRef.current({ lat, lng });
    });

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      pickerMarkerRef.current = null;
    };
    // Initialize map instance once on mount; dynamic updates handled by dedicated effects.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const safe = resolveSafeCoordinates(center[0], center[1]);
    map.setView(safe, map.getZoom(), { animate: true });
  }, [center]);

  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    for (const pin of pins) {
      const [lat, lng] = resolveSafeCoordinates(pin.lat, pin.lng);

      if (heatmapEnabled) {
        const heatColor = pin.status === "Resuelto" ? "#2E9E5B" : "#F28C28";
        L.circle([lat, lng], {
          radius: 180,
          color: heatColor,
          weight: 0,
          fillColor: heatColor,
          fillOpacity: 0.22,
          interactive: false,
        }).addTo(group);
      }

      const marker = L.marker([lat, lng], {
        icon: createPinIcon(pin, pin.id === selectedPinId),
        zIndexOffset: pin.id === selectedPinId ? 500 : 0,
      }).addTo(group);

      marker.on("click", () => {
        onSelectPinRef.current?.(pin.id);
      });
    }
  }, [heatmapEnabled, pins, selectedPinId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!pickerCoords) {
      if (pickerMarkerRef.current) {
        pickerMarkerRef.current.remove();
        pickerMarkerRef.current = null;
      }
      return;
    }

    const safe = resolveSafeCoordinates(pickerCoords[0], pickerCoords[1]);
    if (!pickerMarkerRef.current) {
      const marker = L.marker(safe, {
        icon: createPickerIcon(),
        draggable: Boolean(onPickLocationRef.current),
      }).addTo(map);

      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        onPickLocationRef.current?.({
          lat: Number(pos.lat.toFixed(5)),
          lng: Number(pos.lng.toFixed(5)),
        });
      });

      pickerMarkerRef.current = marker;
    } else {
      pickerMarkerRef.current.setLatLng(safe);
    }
  }, [pickerCoords]);

  return (
    <div
      ref={containerRef}
      className={`isolate z-0 ${className}`}
      aria-label="Mapa interactivo"
    />
  );
}
