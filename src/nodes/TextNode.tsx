import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react'
import { NodeCard } from './NodeCard'
import { useNode } from './useNode'
import type { CanvoNode } from '../types'

export function TextNode({ id, data, selected }: NodeProps<CanvoNode>) {
  const { updateData } = useNode(id)

  return (
    <NodeCard
      id={id}
      kind="text"
      name={data.name}
      selected={selected}
      width={data.width}
      height={data.height}
    >
      <Handle type="target" position={Position.Left} />
      <NodeResizer
        isVisible={selected}
        minWidth={160}
        minHeight={100}
        onResize={(_, p) => updateData({ width: p.width, height: p.height })}
      />
      <textarea
        className="nodrag"
        value={data.text ?? ''}
        placeholder="输入文本内容…"
        onChange={(e) => updateData({ text: e.target.value })}
      />
      <Handle type="source" position={Position.Right} />
    </NodeCard>
  )
}
