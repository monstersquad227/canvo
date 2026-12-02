import { useReactFlow, useStore } from '@xyflow/react'
import {
  MousePointer2,
  Link2,
  ZoomIn,
  ZoomOut,
  Maximize,
  Undo2,
  Redo2,
} from 'lucide-react'

export type CanvasTool = 'select' | 'connect'

interface CanvasToolbarProps {
  tool: CanvasTool
  onToolChange: (t: CanvasTool) => void
}

/** 底部画布工具栏：选择 / 连接工具、缩放控制、撤销重做预留 */
export function CanvasToolbar({ tool, onToolChange }: CanvasToolbarProps) {
  const { zoomIn, zoomOut, fitView } = useReactFlow()
  const zoom = useStore((s) => s.transform[2])

  return (
    <div className="canvas-toolbar">
      <button
        className={tool === 'select' ? 'active' : ''}
        title="选择工具"
        onClick={() => onToolChange('select')}
      >
        <MousePointer2 size={15} />
      </button>
      <button
        className={tool === 'connect' ? 'active' : ''}
        title="连接工具"
        onClick={() => onToolChange('connect')}
      >
        <Link2 size={15} />
      </button>

      <span className="tb-sep" />

      <button title="缩小" onClick={() => zoomOut({ duration: 200 })}>
        <ZoomOut size={15} />
      </button>
      <span className="tb-zoom">{Math.round(zoom * 100)}%</span>
      <button title="放大" onClick={() => zoomIn({ duration: 200 })}>
        <ZoomIn size={15} />
      </button>
      <button title="适应画布内容" onClick={() => fitView({ duration: 300 })}>
        <Maximize size={15} />
      </button>

      <span className="tb-sep" />

      <button disabled title="撤销（预留）">
        <Undo2 size={15} />
      </button>
      <button disabled title="重做（预留）">
        <Redo2 size={15} />
      </button>
    </div>
  )
}
