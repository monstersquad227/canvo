import { useNode } from '../nodes/useNode'
import { Chip, PanelLabel } from './panel-parts'
import type { CanvoNodeData } from '../types'

const SIZE_PRESETS: { label: string; width: number; height: number }[] = [
  { label: '小', width: 200, height: 120 },
  { label: '中', width: 260, height: 160 },
  { label: '大', width: 340, height: 220 },
]

interface Props {
  id: string
  data: CanvoNodeData
}

/** 文字节点关联编辑面板：尺寸调整 + 作为提示词参考的说明 */
export function TextEditorPanel({ id, data }: Props) {
  const { updateData } = useNode(id)

  return (
    <div className="node-panel nodrag">
      <PanelLabel>节点尺寸</PanelLabel>
      <div className="panel-chips">
        {SIZE_PRESETS.map((p) => (
          <Chip
            key={p.label}
            active={data.width === p.width && data.height === p.height}
            onClick={() => updateData({ width: p.width, height: p.height })}
          >
            {p.label}
          </Chip>
        ))}
        <span className="panel-hint">也可拖拽节点边框自由调整</span>
      </div>
      <div className="panel-hint block">
        该文字节点可被图片 / 视频节点通过「引用画布节点」作为提示词参考素材。
      </div>
    </div>
  )
}
