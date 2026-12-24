const DB_NAME = "naturella_offline_queue";
const DB_VERSION = 1;
const STORE_NAME = "actions";

export const OFFLINE_QUEUE_EVENT = "naturella:offline-queue-changed";

export type OfflineQueuedAction =
  | {
      id: string;
      kind: "diagnostic_analyze";
      createdAt: string;
      imageBlob: Blob;
      thumbnailDataUrl: string;
      lang: string;
      cropType: string;
      plantPart: string;
      region: string;
      parcelId: string;
      farmerNote: string;
    }
  | {
      id: string;
      kind: "farm_activity";
      createdAt: string;
      parcelId: string;
      type: string;
      title: string;
      costMad: string;
      revenueMad: string;
      date: string;
    };

export type EnqueueActionInput =
  | Omit<Extract<OfflineQueuedAction, { kind: "diagnostic_analyze" }>, "id" | "createdAt">
  | Omit<Extract<OfflineQueuedAction, { kind: "farm_activity" }>, "id" | "createdAt">;

function isIndexedDbSupported(): boolean {
  return typeof window !== "undefined" && typeof indexedDB !== "undefined";
}

function openQueueDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function notifyQueueChanged(count?: number): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(OFFLINE_QUEUE_EVENT, { detail: { count } })
  );
}

function makeQueueId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `q_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export async function enqueueOfflineAction(
  input: EnqueueActionInput
): Promise<OfflineQueuedAction | null> {
  if (!isIndexedDbSupported()) return null;

  const entry: OfflineQueuedAction = {
    ...input,
    id: makeQueueId(),
    createdAt: new Date().toISOString(),
  } as OfflineQueuedAction;

  const db = await openQueueDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(entry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }

  const count = await getOfflineQueueCount();
  notifyQueueChanged(count);
  return entry;
}

export async function listOfflineActions(): Promise<OfflineQueuedAction[]> {
  if (!isIndexedDbSupported()) return [];

  const db = await openQueueDb();
  try {
    return await new Promise<OfflineQueuedAction[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const items = (req.result as OfflineQueuedAction[]) || [];
        items.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

export async function getOfflineQueueCount(): Promise<number> {
  if (!isIndexedDbSupported()) return 0;
  try {
    const db = await openQueueDb();
    try {
      return await new Promise<number>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).count();
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    } finally {
      db.close();
    }
  } catch {
    return 0;
  }
}

export async function removeOfflineAction(id: string): Promise<void> {
  if (!isIndexedDbSupported()) return;

  const db = await openQueueDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }

  const count = await getOfflineQueueCount();
  notifyQueueChanged(count);
}

let isFlushing = false;

export async function flushOfflineQueue(): Promise<{
  synced: number;
  remaining: number;
}> {
  if (
    !isIndexedDbSupported() ||
    typeof navigator === "undefined" ||
    !navigator.onLine ||
    isFlushing
  ) {
    return { synced: 0, remaining: await getOfflineQueueCount() };
  }

  isFlushing = true;
  let synced = 0;

  try {
    const items = await listOfflineActions();
    for (const item of items) {
      if (!navigator.onLine) break;

      try {
        if (item.kind === "diagnostic_analyze") {
          const formData = new FormData();
          formData.append("intent", "analyze");
          formData.append("image", item.imageBlob, "plant-scan.jpg");
          formData.append("thumbnailDataUrl", item.thumbnailDataUrl);
          formData.append("lang", item.lang);
          formData.append("cropType", item.cropType);
          formData.append("plantPart", item.plantPart);
          formData.append("region", item.region);
          if (item.parcelId) formData.append("parcelId", item.parcelId);
          formData.append("farmerNote", item.farmerNote);

          const res = await fetch("/diagnostic", {
            method: "POST",
            body: formData,
          });
          if (res.ok) {
            await removeOfflineAction(item.id);
            synced += 1;
          } else if (res.status >= 400 && res.status < 500 && res.status !== 429) {
            // Drop unrecoverable invalid client payloads so they don't block the queue
            await removeOfflineAction(item.id);
          }
        } else if (item.kind === "farm_activity") {
          const formData = new FormData();
          formData.append("intent", "add_activity");
          formData.append("parcelId", item.parcelId);
          formData.append("type", item.type);
          formData.append("title", item.title);
          formData.append("costMad", item.costMad);
          formData.append("revenueMad", item.revenueMad);
          formData.append("date", item.date);

          const res = await fetch("/farm", {
            method: "POST",
            body: formData,
          });
          if (res.ok) {
            await removeOfflineAction(item.id);
            synced += 1;
          } else if (res.status >= 400 && res.status < 500) {
            await removeOfflineAction(item.id);
          }
        }
      } catch {
        // Still offline or network glitch — leave item in queue
        break;
      }
    }
  } finally {
    isFlushing = false;
  }

  const remaining = await getOfflineQueueCount();
  notifyQueueChanged(remaining);
  return { synced, remaining };
}
