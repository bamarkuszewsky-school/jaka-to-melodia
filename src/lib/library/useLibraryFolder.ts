import { useCallback, useEffect, useRef, useState } from 'react'
import { canRememberFolder, hasAccess, pickFolder, readFolder, rememberedFolder, type DirHandle } from './folderHandle'
import { scanLibrary, type ScanResult } from './library'

interface Loaded {
  scan: ScanResult<File>
  urls: Map<File, string>
}

/** Zapamiętany folder, którego ta karta jeszcze nie wczytała (czeka na zgodę). */
export interface RememberedFolder {
  name: string
  /** Wczytuje zapamiętany folder — wywołać po kliknięciu (przeglądarka może zapytać o zgodę). */
  restore: () => Promise<ScanResult<File> | null>
}

/**
 * Wczytany folder z muzyką (tylko w pamięci tej karty przeglądarki).
 * `urlFor` daje adres blob: dla pliku — tworzony raz, zwalniany przy zmianie folderu.
 * W Chrome / Edge folder jest zapamiętany: po odświeżeniu wczytuje się sam albo po jednym kliknięciu.
 */
export function useLibraryFolder() {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [remembered, setRemembered] = useState<DirHandle | null>(null)
  const [reading, setReading] = useState(false)
  const urls = loaded?.urls
  const canRemember = canRememberFolder()

  useEffect(() => () => urls?.forEach((u) => URL.revokeObjectURL(u)), [urls])

  const urlFor = useCallback(
    (f: File) => {
      if (!urls) return URL.createObjectURL(f)
      let u = urls.get(f)
      if (!u) {
        u = URL.createObjectURL(f)
        urls.set(f, u)
      }
      return u
    },
    [urls],
  )

  const load = useCallback((files: FileList | File[]) => {
    const scan = scanLibrary(Array.from(files))
    setLoaded({ scan, urls: new Map() })
    setRemembered(null)
    return scan
  }, [])

  const fromHandle = useCallback(
    async (h: DirHandle) => {
      setReading(true)
      try {
        return load(await readFolder(h))
      } finally {
        setReading(false)
      }
    },
    [load],
  )

  // Po odświeżeniu: jeśli przeglądarka nadal pozwala czytać folder, wczytujemy go od razu.
  const tried = useRef(false)
  useEffect(() => {
    if (tried.current || !canRemember) return
    tried.current = true
    void (async () => {
      const h = await rememberedFolder()
      if (!h) return
      try {
        if (await hasAccess(h, false)) await fromHandle(h)
        else setRemembered(h)
      } catch (e) {
        console.error(e)
        setRemembered(h)
      }
    })()
  }, [canRemember, fromHandle])

  /** Okno wyboru folderu, który przeglądarka zapamięta. null = prowadzący zamknął okno. */
  const pick = useCallback(async () => {
    const h = await pickFolder()
    return h ? fromHandle(h) : null
  }, [fromHandle])

  const rememberedInfo: RememberedFolder | null =
    remembered && !loaded
      ? {
          name: remembered.name,
          restore: async () => ((await hasAccess(remembered, true)) ? fromHandle(remembered) : null),
        }
      : null

  return { scan: loaded?.scan ?? null, load, urlFor, canRemember, pick, remembered: rememberedInfo, reading }
}
