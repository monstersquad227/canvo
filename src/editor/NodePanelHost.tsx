import type { RefObject } from 'react'
import { useReactFlow, useStore } from '@xyflow/react'
import { ImageEditorPanel } from './ImageEditorPanel'
import { VideoEditorPanel } from './VideoEditorPanel'
import { TextEditorPanel } from './TextEditorPanel'
import type { CanvoNode } from '../types'

const PANEL_W = 320
/** 估算高度，用于靠近画布边缘时的上下避让 */
const PANEL_H_EST = 400
const GAP = 12
const MARGIN = 8

interface NodePanelHostProps {
  nodes: CanvoNode[]
  /** 画布容器（.flow-wrap），用于计算相对定位与可视边界 */
  containerRef: RefObject<HTMLDivElement | null>
}

/**
 * 独立悬浮操作面板宿主。
 * 与节点组件完全分离：依据 XYFlow 选中状态决定展示哪个面板，
 * 并按节点屏幕位置 + 视口变换实时定位，靠近边缘时自动上下/左右避让。
 */
export function NodePanelHost({ nodes, containerRef }: NodePanelHostProps) {
  const { flowToScreenPosition } = useReactFlow()
  // 订阅视口变换：平移 / 缩放时触发重渲染，使面板跟随节点
  const transform = useStore((s) => s.transform)
  const zoom = transform[2]

  const selected = nodes.find((n) => n.selected)
  if (!selected) return null

  const rect = containerRef.current?.getBoundingClientRect()
  const cw = rect?.width ?? window.innerWidth
  const ch = rect?.height ?? window.innerHeight
  const ox = rect?.left ?? 0
  const oy = rect?.top ?? 0

  const nodeW = selected.width ?? selected.data?.width ?? 200
  const nodeH = selected.height ?? selected.data?.height ?? 200
  const anchor = flowToScreenPosition({ x: selected.position.x, y: selected.position.y })
  const nx = anchor.x - ox
  const ny = anchor.y - oy
  const sw = nodeW * zoom
  const sh = nodeH * zoom

  // 水平居中于节点，并夹在可视区域内
  let left = nx + sw / 2 - PANEL_W / 2
  left = Math.min(Math.max(left, MARGIN), Math.max(MARGIN, cw - PANEL_W - MARGIN))

  // 默认置于节点下方；空间不足时翻转到上方
  let top = ny + sh + GAP
  if (top + PANEL_H_EST > ch - MARGIN) {
    const above = ny - GAP - PANEL_H_EST
    top = above > MARGIN ? above : Math.max(MARGIN, ch - PANEL_H_EST - MARGIN)
  }

  return (
    <div
      className="float-panel"
      style={{ left, top, width: PANEL_W }}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      {selected.type === 'image' && (
        <ImageEditorPanel id={selected.id} data={selected.data} />
      )}
      {selected.type === 'video' && (
        <VideoEditorPanel id={selected.id} data={selected.data} />
      )}
      {selected.type === 'text' && (
        <TextEditorPanel id={selected.id} data={selected.data} />
      )}
    </div>
  )
}
