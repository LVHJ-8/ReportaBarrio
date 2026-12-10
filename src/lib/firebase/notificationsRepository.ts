import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import type { NotificationRecord, ReportStatus } from "@/domain/report";
import { getFirestoreDb } from "./config";

function formatTimestamp(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === "string") {
    return value;
  }
  return new Date().toISOString();
}

/** Builds a clear Spanish civic notification message for a report state transition. */
export function buildStatusNotificationMessage(params: {
  reportTitle: string;
  reportCode?: string;
  nextStatus: ReportStatus;
  crewName?: string;
}): string {
  const shortLabel = params.reportCode
    ? `${params.reportTitle} (${params.reportCode})`
    : params.reportTitle;

  switch (params.nextStatus) {
    case "En revisión":
      return `Tu reporte "${shortLabel}" está en revisión municipal.`;
    case "Asignado":
      return params.crewName && params.crewName !== "Sin asignar"
        ? `${params.crewName} fue asignada a tu reporte "${shortLabel}".`
        : `Tu reporte "${shortLabel}" fue asignado para atención.`;
    case "En proceso":
      return `Tu reporte "${shortLabel}" pasó a En proceso.`;
    case "Resuelto":
      return `Tu reporte "${shortLabel}" fue resuelto. ¡Gracias por mejorar tu barrio!`;
    case "Recibido":
    default:
      return `Recibimos tu reporte "${shortLabel}".`;
  }
}

export function subscribeNotifications(
  uid: string,
  onData: (notifications: NotificationRecord[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(getFirestoreDb(), "notifications", uid, "items"),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: NotificationRecord[] = snapshot.docs.map((item) => {
        const data = item.data();
        return {
          id: item.id,
          userId: uid,
          reportId: String(data.reportId ?? ""),
          reportCode: String(data.reportCode ?? ""),
          title: String(data.title ?? "Actualización de reporte"),
          message: String(data.message ?? ""),
          status: (data.status ?? "Recibido") as ReportStatus,
          read: Boolean(data.read),
          createdAt: formatTimestamp(data.createdAt),
        };
      });
      onData(items);
    },
    (error) => onError?.(error)
  );
}

export async function createStatusNotification(params: {
  targetUid: string;
  reportId: string;
  reportCode?: string;
  reportTitle: string;
  nextStatus: ReportStatus;
  crewName?: string;
}): Promise<void> {
  if (!params.targetUid || params.targetUid === "demo") return;

  const message = buildStatusNotificationMessage({
    reportTitle: params.reportTitle,
    reportCode: params.reportCode,
    nextStatus: params.nextStatus,
    crewName: params.crewName,
  });

  await addDoc(collection(getFirestoreDb(), "notifications", params.targetUid, "items"), {
    userId: params.targetUid,
    reportId: params.reportId,
    reportCode: params.reportCode ?? "",
    title: params.reportTitle,
    message,
    status: params.nextStatus,
    read: false,
    createdAt: serverTimestamp(),
  });
}

export async function markNotificationAsRead(uid: string, notificationId: string): Promise<void> {
  await updateDoc(doc(getFirestoreDb(), "notifications", uid, "items", notificationId), {
    read: true,
  });
}

export async function markAllNotificationsAsRead(
  uid: string,
  notificationIds: readonly string[]
): Promise<void> {
  if (notificationIds.length === 0) return;
  const db = getFirestoreDb();
  const batch = writeBatch(db);
  for (const id of notificationIds) {
    batch.update(doc(db, "notifications", uid, "items", id), { read: true });
  }
  await batch.commit();
}
