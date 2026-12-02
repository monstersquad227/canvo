import { useState, type ReactNode } from 'react'
import { MoreHorizontal, Pencil, Copy, Trash2, Type, Image as ImageIcon, Video as VideoIcon } from 'lucide-react'
import { useNode } from './useNode'
import type { NodeKind } from '../types'

const KIND_META: Record<NodeKind, { icon: typeof Type; label: string }> = {
  text: { icon: Type, label: '文字节点' },
  image: { icon: ImageIcon, label: '图片节点' },
  video: { icon: VideoIcon, label: '视频节点' },
}

interface NodeCardProps {
  id: string
  kind: NodeKind
  name?: string
  selected?: boolean
  width?: number
  height?: number
  /** 节点主体内容（仅展示，不含操作面板） */
  children?: ReactNode
}

/** 节点卡片外壳：类型图标 + 名称 + 操作菜单 + 主体。操作面板由独立浮层负责 */
export function NodeCard({
  id,
  kind,
  name,
  selected,
  width,
  height,
  children,
}: NodeCardProps) {
  const { rename, duplicate, remove } = useNode(id)
  const [menuOpen, setMenuOpen] = useState(false)
  const meta = KIND_META[kind]
  const Icon = meta.icon

  const style: React.CSSProperties = {
    ...(width ? { width } : {}),
    ...(height ? { height } : {}),
  }

  return (
    <div className={`canvo-node ${selected ? 'selected' : ''}`} style={style}>
      <div className="node-head">
        <Icon size={13} className="node-head-icon" />
        <span className="node-name">{name || meta.label}</span>
        <div className="node-menu-wrap">
          <button
            className="node-menu-btn nodrag"
            title="节点操作"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <MoreHorizontal size={14} />
          </button>
          {menuOpen && (
            <div className="node-menu nodrag">
              <button
                onClick={() => {
                  setMenuOpen(false)
                  rename()
                }}
              >
                <Pencil size={13} /> 重命名
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false)
                  duplicate()
                }}
              >
                <Copy size={13} /> 复制
              </button>
              <button
                className="danger"
                onClick={() => {
                  setMenuOpen(false)
                  remove()
                }}
              >
                <Trash2 size={13} /> 删除
              </button>
            </div>
          )}
        </div>
      </div>

      {children}
    </div>
  )
}
