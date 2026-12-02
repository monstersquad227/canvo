import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, ChevronRight, LayoutGrid } from 'lucide-react'
import { createCanvas, listCanvasesFull } from '../db'
import { MiniCover } from '../components/MiniCover'
import { formatRelative } from '../utils'
import type { CanvasRecord } from '../types'

/** 「创作」首页：模式切换 + 横向画布卡片 */
export default function CreateHome() {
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

  return (
    <div className="create-home">
      <div className="mode-switch">
        <button className="mode-pill active">
          <LayoutGrid size={15} />
          画布创作
        </button>
      </div>

      <section className="canvas-row-section">
        <div className="row-head">
          <h2 className="row-title">我的画布</h2>
          <button className="link-btn" onClick={() => navigate('/projects')}>
            查看全部 <ChevronRight size={14} />
          </button>
        </div>

        <div className="canvas-row">
          <button className="canvas-card new-card" onClick={handleCreate}>
            <span className="new-card-plus">
              <Plus size={26} strokeWidth={2.4} />
            </span>
            <span className="new-card-label">新建画布</span>
          </button>

          {!loading &&
            canvases.map((c) => (
              <button
                key={c.id}
                className="canvas-card"
                onClick={() => navigate(`/canvas/${c.id}`)}
              >
                <MiniCover nodes={c.nodes} />
                <div className="card-info">
                  <span className="card-name">{c.name}</span>
                  <span className="card-time">{formatRelative(c.updatedAt)}</span>
                </div>
              </button>
            ))}
        </div>
      </section>
    </div>
  )
}
