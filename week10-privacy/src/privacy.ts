// Visas CampusFlow atslēgas sākas ar šo — arī no iepriekšējām nedēļām.
export const STORAGE_PREFIX = "campusflow.";

export interface StoredItem {
  key: string;
  bytes: number;
}

// Vispirms savācam sarakstu, tikai tad ar to strādājam:
// ja dzēš cilpas laikā, storage.key(i) indeksi nobīdās un daļa atslēgu paliek.
export function campusFlowKeys(storage: Storage): string[] {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key !== null && key.startsWith(STORAGE_PREFIX)) keys.push(key);
  }
  return keys.sort();
}

export function listStoredData(storage: Storage): StoredItem[] {
  const encoder = new TextEncoder();
  return campusFlowKeys(storage).map((key) => ({
    key,
    bytes: encoder.encode(storage.getItem(key) ?? "").length,
  }));
}

// Lietotāja dati vienā JSON — tā, lai cilvēks var tos izlasīt, un cita programma — ielasīt.
export function exportMyData(storage: Storage, now: Date): string {
  const data: Record<string, unknown> = {};
  for (const key of campusFlowKeys(storage)) {
    const raw = storage.getItem(key) ?? "";
    try {
      const parsed: unknown = JSON.parse(raw);
      data[key] = parsed;
    } catch {
      data[key] = raw; // bojāts JSON — atdodam, kā ir, nevis izmetam
    }
  }
  return JSON.stringify({ app: "CampusFlow", exportedAt: now.toISOString(), data }, null, 2);
}

// Dzēš TIKAI CampusFlow atslēgas — citu lietotņu datus uz tās pašas adreses neaiztiekam.
export function deleteMyData(storage: Storage): number {
  const keys = campusFlowKeys(storage);
  for (const key of keys) storage.removeItem(key);
  return keys.length;
}

// Lejupielāde bez servera: teksts → Blob → pagaidu adrese → <a download>.
export function downloadJson(fileName: string, json: string): void {
  const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  // Atbrīvojam atmiņu. Ar nelielu aizturi, lai pārlūks paspēj sākt lejupielādi.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
