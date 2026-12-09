import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  type DocumentData,
  type QueryConstraint,
  type Unsubscribe,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import {
  canTransitionStatus,
  CreateReportInputSchema,
  type CreateReportInput,
  type ReportRecord,
  type ReportStatus,
} from "@/domain/report";
import { getFirebaseStorage, getFirestoreDb } from "./config";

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

function mapDocToReport(id: string, data: DocumentData): ReportRecord {
  return {
    id,
    code: typeof data.code === "string" ? data.code : `#RB-${id.slice(0, 6).toUpperCase()}`,
    title: String(data.title ?? ""),
    type: data.type ?? "Otro",
    description: String(data.description ?? ""),
    location: data.location ?? { lat: -12.0825, lng: -77.0355, address: "", zone: "Lince" },
    reporterId: String(data.reporterId ?? ""),
    reporterName: String(data.reporterName ?? "Vecino"),
    priority: data.priority ?? "Normal",
    status: data.status ?? "Recibido",
    crewId: typeof data.crewId === "string" ? data.crewId : null,
    crewName: String(data.crewName ?? "Sin asignar"),
    beforeImageUrl: String(data.beforeImageUrl ?? ""),
    afterImageUrl: typeof data.afterImageUrl === "string" ? data.afterImageUrl : undefined,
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
    [where("crewId", "==", crewId), orderBy("createdAt", "desc")],
    onData,
    onError
  );
}

export async function getReportById(reportId: string): Promise<ReportRecord | null> {
  const snap = await getDoc(doc(getFirestoreDb(), REPORTS_COLLECTION, reportId));
  if (!snap.exists()) return null;
  return mapDocToReport(snap.id, snap.data());
}

export async function createReport(
  input: CreateReportInput,
  reporter: { uid: string; name: string }
): Promise<string> {
  const parsed = CreateReportInputSchema.parse(input);
  const refDoc = await addDoc(collection(getFirestoreDb(), REPORTS_COLLECTION), {
    ...parsed,
    reporterId: reporter.uid,
    reporterName: reporter.name,
    status: "Recibido" satisfies ReportStatus,
    crewId: null,
    crewName: "Sin asignar",
    beforeImageUrl: parsed.beforeImageUrl ?? "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return refDoc.id;
}

export async function transitionReportStatus(params: {
  reportId: string;
  currentStatus: ReportStatus;
  nextStatus: ReportStatus;
  actorName: string;
  note?: string;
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
}

export async function uploadReportImage(params: {
  reportId: string;
  stage: "before" | "after";
  file: Blob;
  filename: string;
}): Promise<string> {
  const safeName = params.filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storageRef = ref(
    getFirebaseStorage(),
    `reports/${params.reportId}/${params.stage}/${Date.now()}-${safeName}`
  );
  await uploadBytes(storageRef, params.file);
  return getDownloadURL(storageRef);
}
