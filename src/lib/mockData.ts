import {
  getCrewIdByName,
  type ReportPriority,
  type ReportRecord,
  type ReportStatus,
  type ReportType,
} from "@/domain/report";

export type { ReportPriority, ReportStatus, ReportType };

export interface ReportItem {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  type: ReportType;
  description: string;
  address: string;
  zone: string;
  lat: number;
  lng: number;
  distance: string;
  reporter: string;
  reporterPhone: string;
  reporterEmail: string;
  priority: ReportPriority;
  status: ReportStatus;
  crew: string;
  notes: string;
  date: string;
  relativeTime: string;
  image: string;
  gallery: string[];
}

/** Converts a display folio like `#RB-1042` into a URL-safe slug `rb-1042`. */
export function toReportSlug(id: string): string {
  return id.trim().replace(/^#/, "").toLowerCase();
}

export const DEFAULT_REPORT_SLUG = "rb-1042";

export const ADMIN_REPORTS: ReportItem[] = [
  {
    id: "#RB-1042",
    slug: "rb-1042",
    title: "Bache – Av. Arequipa cdra. 12",
    shortTitle: "Bache",
    type: "Bache",
    description:
      "Hundimiento de asfalto en el carril derecho frente al cruce peatonal. El tráfico circula lento y requiere reparación inmediata de la base.",
    address: "Av. Arequipa cdra. 12",
    zone: "Lince Norte",
    lat: -12.0824,
    lng: -77.0341,
    distance: "a 180 m",
    reporter: "Rosa Quispe",
    reporterPhone: "987 654 321",
    reporterEmail: "rosa.quispe@correo.pe",
    priority: "Urgente",
    status: "En proceso",
    crew: "Cuadrilla Norte",
    notes: "Llevar mezcla asfáltica y señalización",
    date: "02/12/2026",
    relativeTime: "Hace 2 h",
    image: "/images/stitch-17ce849c1ff4.jpg",
    gallery: ["/images/stitch-5277daafb729.jpg", "/images/stitch-17ce849c1ff4.jpg"],
  },
  {
    id: "#RB-1041",
    slug: "rb-1041",
    title: "Luminaria apagada – Jr. Cusco 450",
    shortTitle: "Luminaria",
    type: "Luminaria",
    description:
      "Poste de alumbrado público sin iluminación desde hace tres noches frente al parque vecinal.",
    address: "Jr. Cusco 450",
    zone: "Cercado",
    lat: -12.0541,
    lng: -77.0289,
    distance: "a 300 m",
    reporter: "Luis Paredes",
    reporterPhone: "981 224 110",
    reporterEmail: "luis.paredes@correo.pe",
    priority: "Normal",
    status: "Asignado",
    crew: "Cuadrilla Eléctrica",
    notes: "Verificar acometida subterránea y reemplazo de luminaria LED",
    date: "02/12/2026",
    relativeTime: "Hoy, 09:40",
    image: "/images/stitch-babb0b5accc1.jpg",
    gallery: ["/images/stitch-babb0b5accc1.jpg"],
  },
  {
    id: "#RB-1040",
    slug: "rb-1040",
    title: "Rejilla obstruida – Av. Petit Thouars 890",
    shortTitle: "Desagüe",
    type: "Desagüe",
    description:
      "Acumulación de agua pluvial por rejilla obstruida con sedimentos en el cruce de la avenida.",
    address: "Av. Petit Thouars 890",
    zone: "Lince Norte",
    lat: -12.0848,
    lng: -77.0322,
    distance: "a 420 m",
    reporter: "Ana Torres",
    reporterPhone: "994 318 702",
    reporterEmail: "ana.torres@correo.pe",
    priority: "Urgente",
    status: "En revisión",
    crew: "Sin asignar",
    notes: "Requiere inspección con equipo hidrojet",
    date: "01/12/2026",
    relativeTime: "Ayer, 17:10",
    image: "/images/stitch-dbc5abac97b4.jpg",
    gallery: ["/images/stitch-dbc5abac97b4.jpg"],
  },
  {
    id: "#RB-1039",
    slug: "rb-1039",
    title: "Vereda fracturada – Calle Las Camelias 310",
    shortTitle: "Vereda",
    type: "Vereda",
    description:
      "Losas de concreto levantadas por raíces de árbol que dificultan el tránsito de adultos mayores.",
    address: "Calle Las Camelias 310",
    zone: "Lince Norte",
    lat: -12.0891,
    lng: -77.0308,
    distance: "a 650 m",
    reporter: "Jorge Vega",
    reporterPhone: "976 112 904",
    reporterEmail: "jorge.vega@correo.pe",
    priority: "Baja",
    status: "Recibido",
    crew: "Sin asignar",
    notes: "Evaluar poda controlada antes de rehacer paño de vereda",
    date: "01/12/2026",
    relativeTime: "Ayer, 14:05",
    image: "/images/stitch-17ce849c1ff4.jpg",
    gallery: ["/images/stitch-17ce849c1ff4.jpg"],
  },
  {
    id: "#RB-1038",
    slug: "rb-1038",
    title: "Desagüe obstruido – Calle Lima 88",
    shortTitle: "Desagüe",
    type: "Desagüe",
    description:
      "Buzón colmatado con mal olor en la esquina comercial; ya fue desatorado y limpiado.",
    address: "Calle Lima 88, Magdalena",
    zone: "Magdalena",
    lat: -12.0912,
    lng: -77.0684,
    distance: "a 540 m",
    reporter: "Rosa Quispe",
    reporterPhone: "987 654 321",
    reporterEmail: "rosa.quispe@correo.pe",
    priority: "Normal",
    status: "Resuelto",
    crew: "Cuadrilla Sur",
    notes: "Limpieza completada y tapa asegurada",
    date: "28/11/2026",
    relativeTime: "28 nov, 11:20",
    image: "/images/stitch-dbc5abac97b4.jpg",
    gallery: ["/images/stitch-dbc5abac97b4.jpg"],
  },
  {
    id: "#RB-1037",
    slug: "rb-1037",
    title: "Semáforo intermitente – Av. Javier Prado 410",
    shortTitle: "Semáforo",
    type: "Semáforo",
    description:
      "Luz ámbar intermitente en ambos sentidos durante hora punta generando congestión vehicular.",
    address: "Av. Javier Prado 410",
    zone: "Lince Norte",
    lat: -12.0918,
    lng: -77.0294,
    distance: "a 300 m",
    reporter: "Mario Silva",
    reporterPhone: "965 890 120",
    reporterEmail: "mario.silva@correo.pe",
    priority: "Urgente",
    status: "En proceso",
    crew: "Cuadrilla Norte",
    notes: "Revisar controlador electrónico en gabinete lateral",
    date: "27/11/2026",
    relativeTime: "27 nov, 15:30",
    image: "/images/stitch-babb0b5accc1.jpg",
    gallery: ["/images/stitch-babb0b5accc1.jpg"],
  },
  {
    id: "#RB-1036",
    slug: "rb-1036",
    title: "Bache en cruce – Av. Canevaro 520, Lince",
    shortTitle: "Bache",
    type: "Bache",
    description:
      "Desgaste severo de carpeta asfáltica en el cruce peatonal; parchado finalizado.",
    address: "Av. Canevaro 520, Lince",
    zone: "Lince Norte",
    lat: -12.0867,
    lng: -77.0378,
    distance: "a 720 m",
    reporter: "Elena Ríos",
    reporterPhone: "955 402 889",
    reporterEmail: "elena.rios@correo.pe",
    priority: "Normal",
    status: "Resuelto",
    crew: "Cuadrilla Centro",
    notes: "Trabajo cerrado con evidencia fotográfica",
    date: "26/11/2026",
    relativeTime: "26 nov, 10:15",
    image: "/images/stitch-17ce849c1ff4.jpg",
    gallery: ["/images/stitch-17ce849c1ff4.jpg", "/images/stitch-5277daafb729.jpg"],
  },
  {
    id: "#RB-1035",
    slug: "rb-1035",
    title: "Luminaria parque – Parque Mariscal Castilla",
    shortTitle: "Luminaria",
    type: "Luminaria",
    description:
      "Dos reflectores del sendero sur permanecen apagados desde las 19:00 horas.",
    address: "Parque Mariscal Castilla",
    zone: "Lince Norte",
    lat: -12.0853,
    lng: -77.0419,
    distance: "a 800 m",
    reporter: "Pedro Soto",
    reporterPhone: "944 109 321",
    reporterEmail: "pedro.soto@correo.pe",
    priority: "Baja",
    status: "Asignado",
    crew: "Cuadrilla Eléctrica",
    notes: "Programar cambio de temporizador crepuscular",
    date: "25/11/2026",
    relativeTime: "25 nov, 18:00",
    image: "/images/stitch-babb0b5accc1.jpg",
    gallery: ["/images/stitch-babb0b5accc1.jpg"],
  },
];

export function findReportByIdOrSlug(param: string): ReportItem | undefined {
  const normalized = toReportSlug(decodeURIComponent(param));
  return ADMIN_REPORTS.find(
    (item) => item.slug === normalized || toReportSlug(item.id) === normalized
  );
}

/** Converts a static demo `ReportItem` into the canonical `ReportRecord` shape. */
export function mapMockItemToReportRecord(item: ReportItem): ReportRecord {
  const assignedCrewId = getCrewIdByName(item.crew);
  return {
    id: item.slug,
    code: item.id,
    title: item.title,
    type: item.type,
    description: item.description,
    location: {
      lat: item.lat,
      lng: item.lng,
      address: item.address,
      zone: item.zone,
    },
    reporterId: "demo",
    reporterName: item.reporter,
    reporterPhone: item.reporterPhone,
    reporterEmail: item.reporterEmail,
    priority: item.priority,
    status: item.status,
    crewId: assignedCrewId,
    assignedCrewId,
    crewName: item.crew,
    notes: item.notes,
    beforeImageUrl: item.gallery[0] ?? item.image,
    createdAt: item.date,
    updatedAt: item.date,
  };
}

export const CITIZEN_REPORTS: ReportItem[] = [
  {
    ...ADMIN_REPORTS[1],
    address: "Jr. Cusco 450, Cercado",
    relativeTime: "Hoy, 09:40",
  },
  {
    ...ADMIN_REPORTS[0],
    address: "Av. Arequipa cdra. 12, Lince",
    relativeTime: "Ayer, 16:15",
  },
  {
    ...ADMIN_REPORTS[4],
    address: "Calle Lima 88, Magdalena",
    relativeTime: "28 nov, 11:20",
  },
];

export interface CrewMember {
  initials: string;
  name: string;
  role: string;
  bg: string;
}

export interface CrewAssignment {
  id: string;
  title: string;
  addr: string;
  status: ReportStatus;
}

export interface CrewData {
  key: string;
  name: string;
  status: "En servicio" | "En campo";
  statusContainer: string;
  statusDot: string;
  zone: string;
  members: CrewMember[];
  assignedCount: number;
  inProgressCount: number;
  resolvedMonthCount: number;
  assignments: CrewAssignment[];
}

export const CREWS_DATA: CrewData[] = [
  {
    key: "norte",
    name: "Cuadrilla Norte",
    status: "En servicio",
    statusContainer: "bg-success-container text-on-success-container",
    statusDot: "bg-success",
    zone: "Zona Norte · Av. Arequipa – Petit Thouars",
    members: [
      { initials: "LH", name: "Luis Huamán", role: "Líder de cuadrilla", bg: "bg-primary text-on-primary" },
      { initials: "MR", name: "Marco Rojas", role: "Operario vial", bg: "bg-primary-container text-on-primary-container" },
      { initials: "JP", name: "Jorge Paredes", role: "Operario vial", bg: "bg-accent-container text-on-accent-container" },
      { initials: "CR", name: "César Ríos", role: "Conductor", bg: "bg-surface text-on-surface border border-border" },
    ],
    assignedCount: 6,
    inProgressCount: 2,
    resolvedMonthCount: 28,
    assignments: [
      { id: "#RB-1042", title: "Bache profundo", addr: "Av. Arequipa cdra. 12", status: "En proceso" },
      { id: "#RB-1037", title: "Semáforo intermitente", addr: "Av. Javier Prado 410", status: "En proceso" },
      { id: "#RB-1040", title: "Rejilla obstruida", addr: "Av. Petit Thouars 890", status: "En revisión" },
      { id: "#RB-1039", title: "Vereda fracturada", addr: "Calle Las Camelias 310", status: "Recibido" },
    ],
  },
  {
    key: "sur",
    name: "Cuadrilla Sur",
    status: "En servicio",
    statusContainer: "bg-success-container text-on-success-container",
    statusDot: "bg-success",
    zone: "Zona Sur · Av. Canevaro – Arenales",
    members: [
      { initials: "AG", name: "Andrés Gamarra", role: "Líder de cuadrilla", bg: "bg-primary text-on-primary" },
      { initials: "DT", name: "Diego Torres", role: "Operario vial", bg: "bg-primary-container text-on-primary-container" },
      { initials: "FV", name: "Fernando Vega", role: "Conductor", bg: "bg-surface text-on-surface border border-border" },
    ],
    assignedCount: 4,
    inProgressCount: 1,
    resolvedMonthCount: 22,
    assignments: [
      { id: "#RB-1038", title: "Desagüe obstruido", addr: "Calle Lima 88, Magdalena", status: "Resuelto" },
      { id: "#RB-1036", title: "Bache en cruce", addr: "Av. Canevaro 520, Lince", status: "Resuelto" },
    ],
  },
  {
    key: "alumbrado",
    name: "Cuadrilla Eléctrica",
    status: "En campo",
    statusContainer: "bg-accent-container text-on-accent-container",
    statusDot: "bg-accent",
    zone: "Todo el distrito · Red eléctrica",
    members: [
      { initials: "RM", name: "Raúl Mendoza", role: "Técnico electricista", bg: "bg-primary text-on-primary" },
      { initials: "SC", name: "Sandra Chávez", role: "Técnico electricista", bg: "bg-primary-container text-on-primary-container" },
      { initials: "EV", name: "Erick Vargas", role: "Operario de grúa", bg: "bg-accent-container text-on-accent-container" },
      { initials: "KT", name: "Kevin Tapia", role: "Auxiliar de campo", bg: "bg-surface text-on-surface border border-border" },
    ],
    assignedCount: 5,
    inProgressCount: 3,
    resolvedMonthCount: 34,
    assignments: [
      { id: "#RB-1041", title: "Luminaria apagada", addr: "Jr. Cusco 450", status: "Asignado" },
      { id: "#RB-1035", title: "Luminaria parque", addr: "Parque Mariscal Castilla", status: "Asignado" },
    ],
  },
  {
    key: "saneamiento",
    name: "Cuadrilla Saneamiento",
    status: "En servicio",
    statusContainer: "bg-success-container text-on-success-container",
    statusDot: "bg-success",
    zone: "Zona Centro · Redes de desagüe",
    members: [
      { initials: "PG", name: "Pedro Gutiérrez", role: "Líder de saneamiento", bg: "bg-primary text-on-primary" },
      { initials: "NL", name: "Néstor León", role: "Operario hidráulico", bg: "bg-primary-container text-on-primary-container" },
      { initials: "WA", name: "Walter Apaza", role: "Conductor", bg: "bg-surface text-on-surface border border-border" },
    ],
    assignedCount: 3,
    inProgressCount: 1,
    resolvedMonthCount: 19,
    assignments: [
      { id: "#RB-1040", title: "Rejilla obstruida", addr: "Av. Petit Thouars 890", status: "En revisión" },
      { id: "#RB-1038", title: "Desagüe obstruido", addr: "Calle Lima 88, Magdalena", status: "Resuelto" },
    ],
  },
];
