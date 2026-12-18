/**
 * Zapamiętany folder z muzyką (File System Access API — Chrome / Edge na komputerze).
 * Przeglądarka trzyma uchwyt folderu w IndexedDB tej strony, więc po odświeżeniu
 * nie trzeba szukać folderu od nowa: wystarczy zgoda (jedno kliknięcie) albo nawet nic,
 * jeśli w Chrome wybrano „Zezwalaj przy każdej wizycie”. Pliki nie opuszczają komputera.
 */

type PermissionMode = { mode: 'read' }

interface DirHandle {
  kind: 'directory'
  name: string
  values(): AsyncIterableIterator<DirHandle | FileHandle>
  queryPermission?(d: PermissionMode): Promise<PermissionState>
  requestPermission?(d: PermissionMode): Promise<PermissionState>
}

interface FileHandle {
  kind: 'file'
  name: string
  getFile(): Promise<File>
}

type PickerWindow = Window & { showDirectoryPicker?: (o?: { id?: string; mode?: 'read' }) => Promise<DirHandle> }

const DB_NAME = 'jtm-folder'
const STORE = 'uchwyty'
const KEY = 'muzyka'

/** Czy ta przeglądarka umie zapamiętać folder (Safari i Firefox — nie). */
export function canRememberFolder(): boolean {
  return typeof window !== 'undefined' && typeof (window as PickerWindow).showDirectoryPicker === 'function' && 'indexedDB' in window
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb()
  try {
    return await new Promise<T>((resolve, reject) => {
      const req = fn(db.transaction(STORE, mode).objectStore(STORE))
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
  } finally {
    db.close()
  }
}

export async function rememberedFolder(): Promise<DirHandle | null> {
  if (!canRememberFolder()) return null
  try {
    return ((await tx('readonly', (s) => s.get(KEY))) as DirHandle | undefined) ?? null
  } catch {
    return null
  }
}

async function saveFolder(h: DirHandle): Promise<void> {
  try {
    await tx('readwrite', (s) => s.put(h, KEY))
  } catch {
    // Bez zapamiętania folder i tak działa w tej karcie.
  }
}

/** Okno wyboru folderu; null, gdy prowadzący je zamknął. */
export async function pickFolder(): Promise<DirHandle | null> {
  const picker = (window as PickerWindow).showDirectoryPicker
  if (!picker) return null
  try {
    const h = await picker({ id: 'jtm-muzyka', mode: 'read' })
    await saveFolder(h)
    return h
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') return null
    throw e
  }
}

/** Czy wolno czytać folder. `ask` = pokaż zgodę (tylko po kliknięciu przycisku). */
export async function hasAccess(h: DirHandle, ask: boolean): Promise<boolean> {
  const opts: PermissionMode = { mode: 'read' }
  if ((await h.queryPermission?.(opts)) === 'granted') return true
  if (!ask) return false
  return (await h.requestPermission?.(opts)) === 'granted'
}

/**
 * Wszystkie pliki folderu (z podfolderami). Każdy plik dostaje `webkitRelativePath`
 * „folder/RUNDA 1/plik.mp3” — dokładnie jak przy wyborze folderu zwykłym oknem.
 */
export async function readFolder(root: DirHandle): Promise<File[]> {
  const out: File[] = []
  const walk = async (dir: DirHandle, path: string) => {
    for await (const entry of dir.values()) {
      if (entry.name.startsWith('.')) continue
      const rel = `${path}/${entry.name}`
      if (entry.kind === 'directory') await walk(entry, rel)
      else {
        const f = await entry.getFile()
        Object.defineProperty(f, 'webkitRelativePath', { value: rel.slice(1), configurable: true })
        out.push(f)
      }
    }
  }
  await walk(root, `/${root.name}`)
  return out
}

export type { DirHandle }
