import { Type, Image as ImageIcon, Video as VideoIcon } from 'lucide-react'
import type { NodeKind } from '../types'

interface NodeCreateMenuProps {
  /** 屏幕坐标，用于定位菜单 */
  x: number
  y: number
  onCreate: (kind: NodeKind) => void
  onClose: () => void
}

const ITEMS: { kind: NodeKind; label: string; icon: typeof Type }[] = [
  { kind: 'text', label: '文字节点', icon: Type },
  { kind: 'image', label: '图片节点', icon: ImageIcon },
  { kind: 'video', label: '视频节点', icon: VideoIcon },
]

/** 双击画布空白处唤起的节点创建菜单 */
export function NodeCreateMenu({ x, y, onCreate, onClose }: NodeCreateMenuProps) {
  return (
    <>
      <div className="menu-backdrop" onClick={onClose} />
      <div className="create-menu" style={{ left: x, top: y }}>
        {ITEMS.map(({ kind, label, icon: Icon }) => (
          <button key={kind} onClick={() => onCreate(kind)}>
            <Icon size={14} />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </>
  )
}
