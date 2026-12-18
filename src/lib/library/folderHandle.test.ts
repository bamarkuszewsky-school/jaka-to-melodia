import { describe, expect, it } from 'vitest'
import { hasAccess, readFolder, type DirHandle } from './folderHandle'
import { scanLibrary } from './library'

type Tree = { [name: string]: Tree | string }

function dir(name: string, tree: Tree, perm: PermissionState = 'granted'): DirHandle {
  return {
    kind: 'directory',
    name,
    async *values() {
      for (const [n, v] of Object.entries(tree)) {
        if (typeof v === 'string') yield { kind: 'file' as const, name: n, getFile: async () => new File([v], n) }
        else yield dir(n, v)
      }
    },
    queryPermission: async () => perm,
    requestPermission: async () => 'granted',
  }
}

describe('zapamiętany folder z muzyką', () => {
  const root = dir('MUZYKA', {
    'RUNDA 1': { 'Kult - Arahja.mp3': 'x' },
    'RUNDA 3': { 'Budka Suflera - Takie tango.mp3': 'x', 'Budka Suflera - Takie tango.png': 'x' },
    '.DS_Store': 'x',
  })

  it('czyta podfoldery i nadaje ścieżki jak zwykłe okno wyboru folderu', async () => {
    const files = await readFolder(root)
    expect(files.map((f) => f.webkitRelativePath).sort()).toEqual([
      'MUZYKA/RUNDA 1/Kult - Arahja.mp3',
      'MUZYKA/RUNDA 3/Budka Suflera - Takie tango.mp3',
      'MUZYKA/RUNDA 3/Budka Suflera - Takie tango.png',
    ])
    const scan = scanLibrary(files)
    expect(scan.songs.size).toBe(2)
  })

  it('bez kliknięcia nie prosi o zgodę, po kliknięciu prosi', async () => {
    const h = dir('MUZYKA', {}, 'prompt')
    expect(await hasAccess(h, false)).toBe(false)
    expect(await hasAccess(h, true)).toBe(true)
  })
})
