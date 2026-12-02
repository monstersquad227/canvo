import type { CanvoNode } from '../types'

const NODE_COLOR: Record<string, string> = {
  text: '#5b8cff',
  image: '#3ecf8e',
  video: '#b07cff',
}

interface MiniCoverProps {
  nodes?: CanvoNode[]
}

/** 依据画布节点的位置/尺寸/类型，渲染一张等比缩放的封面缩略图 */
export function MiniCover({ nodes }: MiniCoverProps) {
  const items = (nodes ?? []).filter((n) => n.position)

  if (items.length === 0) {
    return <div className="mini-cover mini-cover-empty" />
  }

  const widthOf = (n: CanvoNode) => n.width ?? 200
  const heightOf = (n: CanvoNode) => n.height ?? 120

  const minX = Math.min(...items.map((n) => n.position.x))
  const minY = Math.min(...items.map((n) => n.position.y))
  const maxX = Math.max(...items.map((n) => n.position.x + widthOf(n)))
  const maxY = Math.max(...items.map((n) => n.position.y + heightOf(n)))
  const spanW = Math.max(maxX - minX, 1)
  const spanH = Math.max(maxY - minY, 1)

  return (
    <div className="mini-cover">
      <div className="mini-cover-inner">
        {items.map((n) => (
          <div
            key={n.id}
            className="mini-node"
            style={{
              left: `${((n.position.x - minX) / spanW) * 100}%`,
              top: `${((n.position.y - minY) / spanH) * 100}%`,
              width: `${(widthOf(n) / spanW) * 100}%`,
              height: `${(heightOf(n) / spanH) * 100}%`,
              background: NODE_COLOR[n.type ?? ''] ?? '#5b8cff',
            }}
          />
        ))}
      </div>
    </div>
  )
}
