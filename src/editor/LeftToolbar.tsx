import { useState } from 'react'
import { useReactFlow } from '@xyflow/react'
import {
  PanelLeftOpen,
  PanelLeftClose,
  Type,
  Image as ImageIcon,
  Video as VideoIcon,
} from 'lucide-react'
import type { CanvoNode, NodeKind } from '../types'

const KIND_ICON: Record<NodeKind, typeof Type> = {
  text: Type,
  image: ImageIcon,
  video: VideoIcon,
}

const KIND_LABEL: Record<NodeKind, string> = {
  text: '文字节点',
  image: '图片节点',
  video: '视频节点',
}

/** 左侧窄型工具栏：节点列表入口，展开后可快速定位 / 选择节点 */
export function LeftToolbar({ nodes }: { nodes: CanvoNode[] }) {
  const [open, setOpen] = useState(false)
  const { setNodes, setCenter } = useReactFlow()

  const focus = (node: CanvoNode) => {
    setNodes((nds) =>
      nds.map((n) => ({ ...n, selected: n.id === node.id })),
    )
    const w = node.width ?? 200
    const h = node.height ?? 120
    setCenter(node.position.x + w / 2, node.position.y + h / 2, {
      zoom: 1,
      duration: 400,
    })
  }

  return (
    <div className={`left-toolbar ${open ? 'open' : ''}`}>
      <button
        className="left-toggle"
        title={open ? '收起节点面板' : '展开节点面板'}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
      </button>

      {open && (
        <div className="node-list">
          <div className="node-list-title">节点列表（{nodes.length}）</div>
          {nodes.length === 0 && <div className="node-list-empty">暂无节点</div>}
          {nodes.map((n) => {
            const Icon = KIND_ICON[(n.type as NodeKind) ?? 'text']
            return (
              <button
                key={n.id}
                className={`node-list-item ${n.selected ? 'active' : ''}`}
                onClick={() => focus(n)}
              >
                <Icon size={13} />
                <span>{n.data?.name || KIND_LABEL[(n.type as NodeKind) ?? 'text']}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
