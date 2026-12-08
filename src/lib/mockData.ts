export type ReportStatus =
  | "Recibido"
  | "En revisión"
  | "Asignado"
  | "En proceso"
  | "Resuelto";

export type ReportPriority = "Urgente" | "Normal" | "Baja";

export interface ReportItem {
  id: string;
  title: string;
  shortTitle: string;
  type: "Bache" | "Luminaria" | "Desagüe" | "Vereda" | "Semáforo" | "Otro";
  address: string;
  zone: string;
  reporter: string;
  priority: ReportPriority;
  status: ReportStatus;
  crew: string;
  date: string;
  relativeTime: string;
  image: string;
}

export const ADMIN_REPORTS: ReportItem[] = [
  {
    id: "#RB-1042",
    title: "Bache – Av. Arequipa cdra. 12",
    shortTitle: "Bache",
    type: "Bache",
    address: "Av. Arequipa cdra. 12",
    zone: "Lince Norte",
    reporter: "Rosa Quispe",
    priority: "Urgente",
    status: "En proceso",
    crew: "Cuadrilla Norte",
    date: "02/12/2026",
    relativeTime: "Hace 2 h",
    image: "/images/stitch-17ce849c1ff4.jpg",
  },
  {
    id: "#RB-1041",
    title: "Luminaria apagada – Jr. Cusco 450",
    shortTitle: "Luminaria",
    type: "Luminaria",
    address: "Jr. Cusco 450",
    zone: "Cercado",
    reporter: "Luis Paredes",
    priority: "Normal",
    status: "Asignado",
    crew: "Cuadrilla Eléctrica",
    date: "02/12/2026",
    relativeTime: "Hoy, 09:40",
    image: "/images/stitch-babb0b5accc1.jpg",
  },
  {
    id: "#RB-1040",
    title: "Rejilla obstruida – Av. Petit Thouars 890",
    shortTitle: "Desagüe",
    type: "Desagüe",
    address: "Av. Petit Thouars 890",
    zone: "Lince Norte",
    reporter: "Ana Torres",
    priority: "Urgente",
    status: "En revisión",
    crew: "Sin asignar",
    date: "01/12/2026",
    relativeTime: "Ayer, 17:10",
    image: "/images/stitch-dbc5abac97b4.jpg",
  },
  {
    id: "#RB-1039",
    title: "Vereda fracturada – Calle Las Camelias 310",
    shortTitle: "Vereda",
    type: "Vereda",
    address: "Calle Las Camelias 310",
    zone: "Lince Norte",
    reporter: "Jorge Vega",
    priority: "Baja",
    status: "Recibido",
    crew: "Sin asignar",
    date: "01/12/2026",
    relativeTime: "Ayer, 14:05",
    image: "/images/stitch-17ce849c1ff4.jpg",
  },
  {
    id: "#RB-1038",
    title: "Desagüe obstruido – Calle Lima 88",
    shortTitle: "Desagüe",
    type: "Desagüe",
    address: "Calle Lima 88, Magdalena",
    zone: "Magdalena",
    reporter: "Rosa Quispe",
    priority: "Normal",
    status: "Resuelto",
    crew: "Cuadrilla Sur",
    date: "28/11/2026",
    relativeTime: "28 nov, 11:20",
    image: "/images/stitch-dbc5abac97b4.jpg",
  },
  {
    id: "#RB-1037",
    title: "Semáforo intermitente – Av. Javier Prado 410",
    shortTitle: "Semáforo",
    type: "Semáforo",
    address: "Av. Javier Prado 410",
    zone: "Lince Norte",
    reporter: "Mario Silva",
    priority: "Urgente",
    status: "En proceso",
    crew: "Cuadrilla Norte",
    date: "27/11/2026",
    relativeTime: "27 nov, 15:30",
    image: "/images/stitch-babb0b5accc1.jpg",
  },
  {
    id: "#RB-1036",
    title: "Bache en cruce – Av. Canevaro 520, Lince",
    shortTitle: "Bache",
    type: "Bache",
    address: "Av. Canevaro 520, Lince",
    zone: "Lince Norte",
    reporter: "Elena Ríos",
    priority: "Normal",
    status: "Resuelto",
    crew: "Cuadrilla Centro",
    date: "26/11/2026",
    relativeTime: "26 nov, 10:15",
    image: "/images/stitch-17ce849c1ff4.jpg",
  },
  {
    id: "#RB-1035",
    title: "Luminaria parque – Parque Mariscal Castilla",
    shortTitle: "Luminaria",
    type: "Luminaria",
    address: "Parque Mariscal Castilla",
    zone: "Lince Norte",
    reporter: "Pedro Soto",
    priority: "Baja",
    status: "Asignado",
    crew: "Cuadrilla Eléctrica",
    date: "25/11/2026",
    relativeTime: "25 nov, 18:00",
    image: "/images/stitch-babb0b5accc1.jpg",
  },
];

export const CITIZEN_REPORTS: ReportItem[] = [
  {
    ...ADMIN_REPORTS[1],
    title: "Luminaria apagada – Jr. Cusco 450",
    address: "Jr. Cusco 450, Cercado",
    relativeTime: "Hoy, 09:40",
  },
  {
    ...ADMIN_REPORTS[0],
    title: "Bache – Av. Arequipa cdra. 12",
    address: "Av. Arequipa cdra. 12, Lince",
    relativeTime: "Ayer, 16:15",
  },
  {
    ...ADMIN_REPORTS[4],
    title: "Desagüe obstruido – Calle Lima 88",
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
      { id: "#RB-2026-0412", title: "Bache profundo", addr: "Av. Arequipa cdra. 12", status: "En proceso" },
      { id: "#RB-2026-0415", title: "Vereda fracturada", addr: "Jr. Bernardo Alcedo 340", status: "En proceso" },
      { id: "#RB-2026-0418", title: "Señalización caída", addr: "Av. Petit Thouars cdra. 18", status: "Asignado" },
      { id: "#RB-2026-0421", title: "Hundimiento en calzada", addr: "Ca. Manuel Segura 215", status: "Asignado" },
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
      { id: "#RB-2026-0409", title: "Asfalto deteriorado", addr: "Av. César Canevaro cdra. 6", status: "En proceso" },
      { id: "#RB-2026-0419", title: "Rampa peatonal dañada", addr: "Av. Arenales 1850", status: "Asignado" },
      { id: "#RB-2026-0423", title: "Banca de parque rota", addr: "Parque Castilla – Zona Sur", status: "Asignado" },
    ],
  },
  {
    key: "alumbrado",
    name: "Cuadrilla Alumbrado",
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
      { id: "#RB-2026-0405", title: "Luminaria apagada", addr: "Jr. Joaquín Bernal 410", status: "En proceso" },
      { id: "#RB-2026-0411", title: "Poste con cableado expuesto", addr: "Av. Ignacio Merino 2040", status: "En proceso" },
      { id: "#RB-2026-0420", title: "Reflector de parque sin luz", addr: "Parque Pedro Ruiz Gallo", status: "Asignado" },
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
      { id: "#RB-2026-0407", title: "Desagüe obstruido", addr: "Jr. Risso 290", status: "En proceso" },
      { id: "#RB-2026-0424", title: "Tapa de buzón desplazada", addr: "Av. Militar cdra. 19", status: "Asignado" },
    ],
  },
];
