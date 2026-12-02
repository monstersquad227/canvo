import { Plus, Image as ImageIcon, Video as VideoIcon } from 'lucide-react'
import type { NodeKind } from '../types'

interface EmptyCanvasProps {
  onCreate: (kind: NodeKind) => void
}

/** 空画布引导：居中加号 + 提示 + 快捷创建卡片 */
export function EmptyCanvas({ onCreate }: EmptyCanvasProps) {
  return (
    <div className="empty-canvas">
      <div className="empty-guide">
        <div className="empty-plus">
          <Plus size={30} strokeWidth={2} />
        </div>
        <p className="empty-text">双击画布，创建节点</p>
      </div>

      <div className="empty-quick">
        <button className="quick-card" onClick={() => onCreate('image')}>
          <ImageIcon size={18} />
          <span>生成图片</span>
        </button>
        <button className="quick-card" onClick={() => onCreate('video')}>
          <VideoIcon size={18} />
          <span>生成视频</span>
        </button>
      </div>
    </div>
  )
}
