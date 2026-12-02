import { openDB, type IDBPDatabase } from 'idb'
import type { AssetRecord, CanvasMeta, CanvasRecord, CanvoNode } from './types'

const DB_NAME = 'canvo'
const DB_VERSION = 1
const CANVAS_STORE = 'canvases'
const ASSET_STORE = 'assets'

let dbPromise: Promise<IDBPDatabase> | null = null

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(CANVAS_STORE)) {
          db.createObjectStore(CANVAS_STORE, { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains(ASSET_STORE)) {
          db.createObjectStore(ASSET_STORE, { keyPath: 'id' })
        }
      },
    })
  }
  return dbPromise
}

export function uid(prefix = ''): string {
  return prefix + Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

/** 仅保留可结构化克隆的字段，避免把运行时对象写入 IndexedDB */
function sanitizeNodes(nodes: CanvoNode[]): CanvoNode[] {
  return nodes.map((n) => ({
    id: n.id,
    type: n.type,
    position: { x: n.position.x, y: n.position.y },
    data: JSON.parse(JSON.stringify(n.data ?? {})),
    ...(n.width ? { width: n.width } : {}),
    ...(n.height ? { height: n.height } : {}),
  })) as CanvoNode[]
}

function sanitizeEdges(edges: CanvasRecord['edges']): CanvasRecord['edges'] {
  return edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    ...(e.sourceHandle ? { sourceHandle: e.sourceHandle } : {}),
    ...(e.targetHandle ? { targetHandle: e.targetHandle } : {}),
  }))
}

function toMeta(r: CanvasRecord): CanvasMeta {
  return {
    id: r.id,
    name: r.name,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    nodeCount: r.nodes?.length ?? 0,
  }
}

export async function listCanvases(): Promise<CanvasMeta[]> {
  const db = await getDB()
  const all = (await db.getAll(CANVAS_STORE)) as CanvasRecord[]
  return all.map(toMeta).sort((a, b) => b.updatedAt - a.updatedAt)
}

/** 返回完整画布记录（含节点，用于渲染封面缩略图），不含二进制 */
export async function listCanvasesFull(): Promise<CanvasRecord[]> {
  const db = await getDB()
  const all = (await db.getAll(CANVAS_STORE)) as CanvasRecord[]
  return all.sort((a, b) => b.updatedAt - a.updatedAt)
}

/** 返回全部资源记录（含二进制，用于资产页缩略图） */
export async function listAssets(): Promise<AssetRecord[]> {
  const db = await getDB()
  return (await db.getAll(ASSET_STORE)) as AssetRecord[]
}

export async function getCanvas(id: string): Promise<CanvasRecord | undefined> {
  const db = await getDB()
  return (await db.get(CANVAS_STORE, id)) as CanvasRecord | undefined
}

export async function createCanvas(name: string): Promise<CanvasRecord> {
  const db = await getDB()
  const now = Date.now()
  const record: CanvasRecord = {
    id: uid('c_'),
    name: name.trim() || '未命名画布',
    createdAt: now,
    updatedAt: now,
    nodeCount: 0,
    nodes: [],
    edges: [],
  }
  await db.put(CANVAS_STORE, record)
  return record
}

export async function saveCanvas(
  id: string,
  patch: { name?: string; nodes?: CanvoNode[]; edges?: CanvasRecord['edges'] },
): Promise<void> {
  const db = await getDB()
  const existing = (await db.get(CANVAS_STORE, id)) as CanvasRecord | undefined
  if (!existing) return
  const next: CanvasRecord = {
    ...existing,
    ...patch,
    nodes: patch.nodes ? sanitizeNodes(patch.nodes) : existing.nodes,
    edges: patch.edges ? sanitizeEdges(patch.edges) : existing.edges,
    nodeCount: (patch.nodes ?? existing.nodes).length,
    updatedAt: Date.now(),
  }
  await db.put(CANVAS_STORE, next)
}

export async function renameCanvas(id: string, name: string): Promise<void> {
  await saveCanvas(id, { name })
}

export async function deleteCanvas(id: string): Promise<void> {
  const db = await getDB()
  const record = (await db.get(CANVAS_STORE, id)) as CanvasRecord | undefined
  if (record) {
    const assetIds = new Set(
      record.nodes.map((n) => n.data?.assetId).filter(Boolean) as string[],
    )
    const tx = db.transaction([CANVAS_STORE, ASSET_STORE], 'readwrite')
    await tx.objectStore(CANVAS_STORE).delete(id)
    for (const assetId of assetIds) {
      await tx.objectStore(ASSET_STORE).delete(assetId)
    }
    await tx.done
  } else {
    await db.delete(CANVAS_STORE, id)
  }
}

export async function putAsset(blob: Blob, type: string): Promise<string> {
  const db = await getDB()
  const id = uid('a_')
  const record: AssetRecord = { id, blob, type }
  await db.put(ASSET_STORE, record)
  return id
}

export async function getAsset(id: string): Promise<AssetRecord | undefined> {
  const db = await getDB()
  return (await db.get(ASSET_STORE, id)) as AssetRecord | undefined
}

export async function deleteAsset(id: string): Promise<void> {
  const db = await getDB()
  await db.delete(ASSET_STORE, id)
}
