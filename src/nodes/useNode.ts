import { useCallback } from 'react'
import { useReactFlow } from '@xyflow/react'
import { uid } from '../db'
import type { CanvoNode, CanvoNodeData } from '../types'

/** 节点通用操作：更新数据 / 重命名 / 复制 / 删除 */
export function useNode(id: string) {
  const { setNodes, deleteElements, addNodes, getNode } = useReactFlow()

  const updateData = useCallback(
    (patch: Partial<CanvoNodeData>) =>
      setNodes((nds) =>
        nds.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...patch } } : n)),
      ),
    [id, setNodes],
  )

  const rename = useCallback(() => {
    const node = getNode(id) as CanvoNode | undefined
    const current = node?.data?.name ?? ''
    const next = window.prompt('节点名称', current)
    if (next === null) return
    updateData({ name: next.trim() || current })
  }, [id, getNode, updateData])

  const duplicate = useCallback(() => {
    const node = getNode(id) as CanvoNode | undefined
    if (!node) return
    addNodes({
      ...node,
      id: uid('n_'),
      position: { x: node.position.x + 48, y: node.position.y + 48 },
      selected: false,
      data: { ...node.data },
    } as CanvoNode)
  }, [id, getNode, addNodes])

  const remove = useCallback(() => {
    deleteElements({ nodes: [{ id }] })
  }, [id, deleteElements])

  return { updateData, rename, duplicate, remove }
}
