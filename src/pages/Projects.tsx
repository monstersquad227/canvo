import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import {
  createCanvas,
  deleteCanvas,
  listCanvasesFull,
  renameCanvas,
} from '../db'
import { MiniCover } from '../components/MiniCover'
import { formatRelative } from '../utils'
import type { CanvasRecord } from '../types'

/** 「项目」页：全部画布的网格视图，支持新建 / 重命名 / 删除 */
export default function Projects() {
  const navigate = useNavigate()
  const [canvases, setCanvases] = useState<CanvasRecord[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setCanvases(await listCanvasesFull())
    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const handleCreate = async () => {
    const record = await createCanvas('未命名画布')
    navigate(`/canvas/${record.id}`)
  }

  const handleRename = async (e: React.MouseEvent, c: CanvasRecord) => {
    e.stopPropagation()
    const name = window.prompt('重命名画布', c.name)
    if (name === null || !name.trim()) return
    await renameCanvas(c.id, name.trim())
    refresh()
  }

  const handleDelete = async (e: React.MouseEvent, c: CanvasRecord) => {
    e.stopPropagation()
    if (!window.confirm(`确定删除画布「${c.name}」？此操作不可撤销。`)) return
    await deleteCanvas(c.id)
    refresh()
  }

  return (
    <div className="page">
      <div className="page-head">
        <h2 className="page-title">项目</h2>
        <button className="btn btn-primary" onClick={handleCreate}>
          <Plus size={15} /> 新建画布
        </button>
      </div>

      {loading ? (
        <div className="empty">加载中…</div>
      ) : canvases.length === 0 ? (
        <div className="empty">还没有任何画布，去「创作」页新建一个吧。</div>
      ) : (
        <div className="project-grid">
          {canvases.map((c) => (
            <div
              key={c.id}
              className="canvas-card grid-card"
              onClick={() => navigate(`/canvas/${c.id}`)}
            >
              <div className="card-actions">
                <button
                  className="icon-btn"
                  title="重命名"
                  onClick={(e) => handleRename(e, c)}
                >
                  <Pencil size={14} />
                </button>
                <button
                  className="icon-btn danger"
                  title="删除"
                  onClick={(e) => handleDelete(e, c)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <MiniCover nodes={c.nodes} />
              <div className="card-info">
                <span className="card-name">{c.name}</span>
                <span className="card-time">
                  {c.nodes?.length ?? 0} 个节点 · {formatRelative(c.updatedAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
