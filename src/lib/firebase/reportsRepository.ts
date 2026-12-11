import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type QueryConstraint,
  type Unsubscribe,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import {
  canTransitionStatus,
  CloseWorkInputSchema,
  CreateReportInputSchema,
  DEFAULT_CUSCO_DISTRICT,
  getCrewNameById,
  normalizeCuscoZone,
  type CreateReportInput,
  type ReportPriority,
  type ReportRecord,
  type ReportStatus,
  type TimelineEventRecord,
} from "@/domain/report";
import { compressImageToDataUrl } from "@/lib/imageCompression";
import { DEFAULT_MAP_CENTER } from "@/lib/maps/mapConfig";
import { getFirebaseStorage, getFirestoreDb } from "./config";
import { createStatusNotification } from "./notificationsRepository";

const REPORTS_COLLECTION = "reports";

function formatTimestamp(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === "string") {
    return value;
  }
  return new Date().toISOString();
}

export function mapDocToReport(id: string, data: DocumentData): ReportRecord {
  const rawLocation =
    typeof data.location === "object" && data.location !== null
      ? (data.location as Record<string, unknown>)
      : {};

  const assignedCrewId =
    typeof data.assignedCrewId === "string"
      ? data.assignedCrewId
      : typeof data.crewId === "string"
        ? data.crewId
        : null;

  const beforeImageUrl =
    typeof data.beforeImageUrl === "string" && data.beforeImageUrl
      ? data.beforeImageUrl
      : typeof data.beforePhotoUrl === "string"
        ? data.beforePhotoUrl
        : "";

  const afterImageUrl =
    typeof data.afterImageUrl === "string" && data.afterImageUrl
      ? data.afterImageUrl
      : typeof data.afterPhotoUrl === "string" && data.afterPhotoUrl
        ? data.afterPhotoUrl
        : undefined;

  return {
    id,
    code: typeof data.code === "string" ? data.code : `#RB-${id.slice(0, 6).toUpperCase()}`,
    title: String(data.title ?? ""),
    type: data.type ?? "Otro",
    description: String(data.description ?? ""),
    location: {
      lat: typeof rawLocation.lat === "number" ? rawLocation.lat : DEFAULT_MAP_CENTER[0],
      lng: typeof rawLocation.lng === "number" ? rawLocation.lng : DEFAULT_MAP_CENTER[1],
      ...(typeof rawLocation.geohash === "string" ? { geohash: rawLocation.geohash } : {}),
      address: typeof rawLocation.address === "string" ? rawLocation.address : "",
      zone: normalizeCuscoZone(
        typeof rawLocation.zone === "string" ? rawLocation.zone : DEFAULT_CUSCO_DISTRICT
      ),
    },
    reporterId: String(data.reporterId ?? ""),
    reporterName: String(data.reporterName ?? "Vecino"),
    reporterPhone: typeof data.reporterPhone === "string" ? data.reporterPhone : undefined,
    reporterEmail: typeof data.reporterEmail === "string" ? data.reporterEmail : undefined,
    priority: data.priority ?? "Normal",
    status: data.status ?? "Recibido",
    crewId: assignedCrewId,
    assignedCrewId,
    crewName:
      typeof data.crewName === "string" && data.crewName
        ? data.crewName
        : getCrewNameById(assignedCrewId),
    notes: typeof data.notes === "string" ? data.notes : undefined,
    beforeImageUrl,
    afterImageUrl,
    materials: Array.isArray(data.materials) ? data.materials.map(String) : undefined,
    resolutionNotes: typeof data.resolutionNotes === "string" ? data.resolutionNotes : undefined,
    createdAt: formatTimestamp(data.createdAt),
    updatedAt: formatTimestamp(data.updatedAt),
  };
}

function subscribeQuery(
  constraints: QueryConstraint[],
  onData: (reports: ReportRecord[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(collection(getFirestoreDb(), REPORTS_COLLECTION), ...constraints);
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((item) => mapDocToReport(item.id, item.data()));
      onData(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export function subscribeAllReports(
  onData: (reports: ReportRecord[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  return subscribeQuery([orderBy("createdAt", "desc")], onData, onError);
}

export function subscribeReportsByStatus(
  status: ReportStatus,
  onData: (reports: ReportRecord[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  return subscribeQuery(
    [where("status", "==", status), orderBy("createdAt", "desc")],
    onData,
    onError
  );
}

export function subscribeReportsByReporter(
  reporterId: string,
  onData: (reports: ReportRecord[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  return subscribeQuery(
    [where("reporterId", "==", reporterId), orderBy("createdAt", "desc")],
    onData,
    onError
  );
}

export function subscribeReportsByCrew(
  crewId: string,
  onData: (reports: ReportRecord[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  return subscribeQuery(
    [where("assignedCrewId", "==", crewId), orderBy("createdAt", "desc")],
    onData,
    onError
  );
}

export function subscribeReportById(
  reportId: string,
  onData: (report: ReportRecord | null) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  return onSnapshot(
    doc(getFirestoreDb(), REPORTS_COLLECTION, reportId),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(mapDocToReport(snap.id, snap.data()));
    },
    (error) => {
      onError?.(error);
    }
  );
}

export function subscribeReportTimeline(
  reportId: string,
  onData: (events: TimelineEventRecord[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(getFirestoreDb(), REPORTS_COLLECTION, reportId, "timeline"),
    orderBy("createdAt", "asc")
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((item) => {
        const d = item.data();
        return {
          id: item.id,
          fromStatus: (d.fromStatus ?? "Recibido") as ReportStatus,
          toStatus: (d.toStatus ?? "Recibido") as ReportStatus,
          actorName: String(d.actorName ?? "Sistema"),
          note: String(d.note ?? ""),
          createdAt: formatTimestamp(d.createdAt),
        };
      });
      onData(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export async function getReportById(reportId: string): Promise<ReportRecord | null> {
  const snap = await getDoc(doc(getFirestoreDb(), REPORTS_COLLECTION, reportId));
  if (!snap.exists()) return null;
  return mapDocToReport(snap.id, snap.data());
}

async function uploadImageWithHybridFallback(params: {
  reportId: string;
  stage: "before" | "after";
  imageFile: File;
}): Promise<{ url: string; uploadedToStorage: boolean; warning?: string }> {
  try {
    const url = await uploadReportImage({
      reportId: params.reportId,
      stage: params.stage,
      file: params.imageFile,
      filename: params.imageFile.name || `${params.stage}-photo.jpg`,
      contentType: params.imageFile.type || "image/jpeg",
    });
    return { url, uploadedToStorage: true };
  } catch {
    const compactFallback = await compressImageToDataUrl(params.imageFile);
    if (compactFallback) {
      return { url: compactFallback, uploadedToStorage: false };
    }
    return {
      url: "",
      uploadedToStorage: false,
      warning:
        "El reporte se guardó en Firestore, pero no se pudo subir ni comprimir la imagen.",
    };
  }
}

export async function createReport(
  input: CreateReportInput,
  reporter: { uid: string; name: string; phone?: string; email?: string },
  imageFile?: File | null,
  options?: { assignedCrewId?: string | null; status?: ReportStatus }
): Promise<{ id: string; photoUploaded: boolean; photoWarning?: string }> {
  const parsed = CreateReportInputSchema.parse(input);
  const db = getFirestoreDb();
  const reportRef = doc(collection(db, REPORTS_COLLECTION));

  let beforeImageUrl = parsed.beforeImageUrl ?? "";
  let photoUploaded = Boolean(beforeImageUrl);
  let photoWarning: string | undefined;

  if (imageFile) {
    const uploadResult = await uploadImageWithHybridFallback({
      reportId: reportRef.id,
      stage: "before",
      imageFile,
    });
    beforeImageUrl = uploadResult.url;
    photoUploaded = Boolean(uploadResult.url);
    photoWarning = uploadResult.warning;
  }

  const assignedCrewId = options?.assignedCrewId ?? null;
  const crewName = getCrewNameById(assignedCrewId);
  const status: ReportStatus =
    options?.status ?? (assignedCrewId ? "Asignado" : "Recibido");

  await setDoc(reportRef, {
    ...parsed,
    location: {
      ...parsed.location,
      zone: normalizeCuscoZone(parsed.location.zone),
    },
    code: `#RB-${reportRef.id.slice(0, 6).toUpperCase()}`,
    reporterId: reporter.uid,
    reporterName: reporter.name,
    reporterPhone: reporter.phone ?? "",
    reporterEmail: reporter.email ?? "",
    status,
    crewId: assignedCrewId,
    assignedCrewId,
    crewName,
    notes: "",
    beforeImageUrl,
    beforePhotoUrl: beforeImageUrl,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return { id: reportRef.id, photoUploaded, photoWarning };
}

async function notifyReporterSafely(params: {
  reporterId?: string;
  reportId: string;
  reportCode?: string;
  reportTitle?: string;
  nextStatus: ReportStatus;
  crewName?: string;
}): Promise<void> {
  if (!params.reporterId || !params.reportTitle) return;
  try {
    await createStatusNotification({
      targetUid: params.reporterId,
      reportId: params.reportId,
      reportCode: params.reportCode,
      reportTitle: params.reportTitle,
      nextStatus: params.nextStatus,
      crewName: params.crewName,
    });
  } catch {
    // Non-blocking: notification failure must not fail the core report state update.
  }
}

export async function updateReportByAdmin(params: {
  reportId: string;
  currentStatus: ReportStatus;
  nextStatus: ReportStatus;
  currentPriority?: ReportPriority;
  previousCrewId?: string | null;
  assignedCrewId: string | null;
  priority: ReportPriority;
  zone?: string;
  notes: string;
  previousNotes?: string;
  actorName: string;
  reporterId?: string;
  reportCode?: string;
  reportTitle?: string;
}): Promise<void> {
  const db = getFirestoreDb();
  const reportRef = doc(db, REPORTS_COLLECTION, params.reportId);
  const crewName = getCrewNameById(params.assignedCrewId);
  const normalizedZone = params.zone !== undefined ? normalizeCuscoZone(params.zone) : undefined;
  const trimmedNotes = params.notes.trim();

  await updateDoc(reportRef, {
    status: params.nextStatus,
    crewId: params.assignedCrewId,
    assignedCrewId: params.assignedCrewId,
    crewName,
    priority: params.priority,
    ...(normalizedZone ? { "location.zone": normalizedZone } : {}),
    notes: trimmedNotes,
    updatedAt: serverTimestamp(),
  });

  const statusChanged = params.currentStatus !== params.nextStatus;
  const crewChanged =
    params.previousCrewId !== undefined && params.previousCrewId !== params.assignedCrewId;
  const priorityChanged =
    params.currentPriority !== undefined && params.currentPriority !== params.priority;
  const notesChanged =
    params.previousNotes !== undefined
      ? trimmedNotes !== params.previousNotes.trim()
      : Boolean(trimmedNotes);

  if (statusChanged || crewChanged || priorityChanged || notesChanged) {
    const fallbackNote = crewChanged
      ? params.assignedCrewId
        ? params.previousCrewId
          ? `Reasignado a ${crewName}`
          : `Asignado a ${crewName}`
        : "Desasignado de cuadrilla; devuelto a revisión"
      : statusChanged
        ? `Asignado a ${crewName}`
        : priorityChanged
          ? `Prioridad actualizada a ${params.priority}`
          : trimmedNotes;

    await addDoc(collection(reportRef, "timeline"), {
      fromStatus: params.currentStatus,
      toStatus: params.nextStatus,
      actorName: params.actorName,
      note: trimmedNotes || fallbackNote,
      createdAt: serverTimestamp(),
    });
  }

  if (statusChanged || crewChanged) {
    await notifyReporterSafely({
      reporterId: params.reporterId,
      reportId: params.reportId,
      reportCode: params.reportCode,
      reportTitle: params.reportTitle,
      nextStatus: params.nextStatus,
      crewName,
    });
  }
}

/** Assigns, reassigns, or unassigns a crew for a report and syncs status, Cusco zone, timeline, and notification. */
export async function assignReportCrewByAdmin(params: {
  report: ReportRecord;
  nextCrewId: string | null;
  actorName: string;
}): Promise<void> {
  const { report, nextCrewId, actorName } = params;
  const nextStatus: ReportStatus =
    report.status === "Resuelto"
      ? "Resuelto"
      : nextCrewId
        ? "Asignado"
        : "En revisión";

  await updateReportByAdmin({
    reportId: report.id,
    currentStatus: report.status,
    nextStatus,
    currentPriority: report.priority,
    previousCrewId: report.assignedCrewId,
    assignedCrewId: nextCrewId,
    priority: report.priority,
    zone: normalizeCuscoZone(report.location.zone),
    notes: report.notes ?? "",
    previousNotes: report.notes ?? "",
    actorName,
    reporterId: report.reporterId,
    reportCode: report.code,
    reportTitle: report.title,
  });
}

/** Deletes a report and its timeline subcollection in a Firestore batch (admin only). */
export async function deleteReportByAdmin(reportId: string): Promise<void> {
  const db = getFirestoreDb();
  const reportRef = doc(db, REPORTS_COLLECTION, reportId);
  const timelineSnap = await getDocs(collection(reportRef, "timeline"));

  const batch = writeBatch(db);
  for (const timelineDoc of timelineSnap.docs) {
    batch.delete(timelineDoc.ref);
  }
  batch.delete(reportRef);
  await batch.commit();
}

export async function startCrewWork(params: {
  reportId: string;
  currentStatus: ReportStatus;
  actorName: string;
  reporterId?: string;
  reportCode?: string;
  reportTitle?: string;
}): Promise<void> {
  if (params.currentStatus === "En proceso" || params.currentStatus === "Resuelto") {
    return;
  }

  const db = getFirestoreDb();
  const reportRef = doc(db, REPORTS_COLLECTION, params.reportId);

  await updateDoc(reportRef, {
    status: "En proceso" satisfies ReportStatus,
    updatedAt: serverTimestamp(),
  });

  await addDoc(collection(reportRef, "timeline"), {
    fromStatus: params.currentStatus,
    toStatus: "En proceso" satisfies ReportStatus,
    actorName: params.actorName,
    note: "Cuadrilla inició trabajos en campo.",
    createdAt: serverTimestamp(),
  });

  await notifyReporterSafely({
    reporterId: params.reporterId,
    reportId: params.reportId,
    reportCode: params.reportCode,
    reportTitle: params.reportTitle,
    nextStatus: "En proceso",
  });
}

export async function closeCrewWork(params: {
  reportId: string;
  currentStatus: ReportStatus;
  materials: string[];
  resolutionNotes: string;
  actorName: string;
  afterImageFile?: File | null;
  reporterId?: string;
  reportCode?: string;
  reportTitle?: string;
}): Promise<{ photoUrl: string; photoWarning?: string }> {
  let afterImageUrl = "";
  let photoWarning: string | undefined;

  if (params.afterImageFile) {
    const uploadResult = await uploadImageWithHybridFallback({
      reportId: params.reportId,
      stage: "after",
      imageFile: params.afterImageFile,
    });
    afterImageUrl = uploadResult.url;
    photoWarning = uploadResult.warning;
  }

  const validation = CloseWorkInputSchema.safeParse({
    reportId: params.reportId,
    afterImageUrl: afterImageUrl || "https://reportabarrio.local/sin-foto",
    materials: params.materials,
    resolutionNotes: params.resolutionNotes,
  });

  if (!validation.success) {
    throw new Error(
      validation.error.issues[0]?.message ?? "Completa los datos de cierre."
    );
  }

  const db = getFirestoreDb();
  const reportRef = doc(db, REPORTS_COLLECTION, params.reportId);

  await updateDoc(reportRef, {
    status: "Resuelto" satisfies ReportStatus,
    materials: validation.data.materials,
    resolutionNotes: validation.data.resolutionNotes,
    afterImageUrl,
    afterPhotoUrl: afterImageUrl,
    updatedAt: serverTimestamp(),
  });

  await addDoc(collection(reportRef, "timeline"), {
    fromStatus: params.currentStatus,
    toStatus: "Resuelto" satisfies ReportStatus,
    actorName: params.actorName,
    note: validation.data.resolutionNotes,
    createdAt: serverTimestamp(),
  });

  await notifyReporterSafely({
    reporterId: params.reporterId,
    reportId: params.reportId,
    reportCode: params.reportCode,
    reportTitle: params.reportTitle,
    nextStatus: "Resuelto",
  });

  return { photoUrl: afterImageUrl, photoWarning };
}

export async function transitionReportStatus(params: {
  reportId: string;
  currentStatus: ReportStatus;
  nextStatus: ReportStatus;
  actorName: string;
  note?: string;
  reporterId?: string;
  reportCode?: string;
  reportTitle?: string;
}): Promise<void> {
  if (!canTransitionStatus(params.currentStatus, params.nextStatus)) {
    throw new Error(
      `Transición no permitida de "${params.currentStatus}" a "${params.nextStatus}".`
    );
  }

  const db = getFirestoreDb();
  const reportRef = doc(db, REPORTS_COLLECTION, params.reportId);

  await updateDoc(reportRef, {
    status: params.nextStatus,
    updatedAt: serverTimestamp(),
  });

  await addDoc(collection(reportRef, "timeline"), {
    fromStatus: params.currentStatus,
    toStatus: params.nextStatus,
    actorName: params.actorName,
    note: params.note ?? "",
    createdAt: serverTimestamp(),
  });

  if (params.currentStatus !== params.nextStatus) {
    await notifyReporterSafely({
      reporterId: params.reporterId,
      reportId: params.reportId,
      reportCode: params.reportCode,
      reportTitle: params.reportTitle,
      nextStatus: params.nextStatus,
    });
  }
}

export async function uploadReportImage(params: {
  reportId: string;
  stage: "before" | "after";
  file: Blob;
  filename: string;
  contentType?: string;
}): Promise<string> {
  const safeName = params.filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storageRef = ref(
    getFirebaseStorage(),
    `reports/${params.reportId}/${params.stage}/${Date.now()}-${safeName}`
  );
  await uploadBytes(storageRef, params.file, {
    contentType: params.contentType || params.file.type || "image/jpeg",
  });
  return getDownloadURL(storageRef);
}
