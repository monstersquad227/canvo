import { useState } from 'react'
import { useReactFlow } from '@xyflow/react'
import { Link2, Type, Image as ImageIcon } from 'lucide-react'
import type { CanvoNode } from '../types'

interface CanvasRefPickerProps {
  excludeId: string
  /** 选择文字节点时回调（作为提示词参考） */
  onPickText?: (text: string, name: string) => void
  /** 选择图片节点时回调（作为参考图） */
  onPickImage?: (assetId: string, name: string) => void
}

/** 引用画布中其它节点：文字节点作为提示词素材，图片节点作为参考图 */
export function CanvasRefPicker({ excludeId, onPickText, onPickImage }: CanvasRefPickerProps) {
  const { getNodes } = useReactFlow()
  const [open, setOpen] = useState(false)

  const candidates = (getNodes() as CanvoNode[]).filter(
    (n) => n.id !== excludeId && (n.type === 'text' || n.type === 'image'),
  )

  return (
    <div className="ref-picker">
      <button
        type="button"
        className="chip nodrag"
        onClick={() => setOpen((v) => !v)}
      >
        <Link2 size={12} /> 引用画布节点
      </button>
      {open && (
        <div className="ref-list nodrag">
          {candidates.length === 0 && <div className="ref-empty">画布中没有可引用的节点</div>}
          {candidates.map((n) => {
            const isText = n.type === 'text'
            const label = n.data?.name || (isText ? '文字节点' : '图片节点')
            const disabled =
              (isText && !onPickText) || (!isText && !onPickImage) || (!isText && !n.data?.assetId)
            return (
              <button
                key={n.id}
                type="button"
                disabled={!!disabled}
                onClick={() => {
                  if (isText) onPickText?.(n.data?.text ?? '', label)
                  else onPickImage?.(n.data?.assetId as string, label)
                  setOpen(false)
                }}
              >
                {isText ? <Type size={12} /> : <ImageIcon size={12} />}
                <span>{label}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
