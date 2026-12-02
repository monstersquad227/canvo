import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react'
import { NodeCard } from './NodeCard'
import { MediaBody } from './MediaBody'
import { useNode } from './useNode'
import type { CanvoNode } from '../types'

export function VideoNode({ id, data, selected }: NodeProps<CanvoNode>) {
  const { updateData } = useNode(id)

  return (
    <NodeCard
      id={id}
      kind="video"
      name={data.name}
      selected={selected}
      width={data.width}
      height={data.height}
    >
      <Handle type="target" position={Position.Left} />
      <NodeResizer
        isVisible={selected}
        minWidth={200}
        minHeight={140}
        onResize={(_, p) => updateData({ width: p.width, height: p.height })}
      />
      <MediaBody
        kind="video"
        data={data}
        onAsset={(assetId, mime) => updateData({ assetId, mime })}
      />
      <Handle type="source" position={Position.Right} />
    </NodeCard>
  )
}
