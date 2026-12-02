import { useRef } from 'react'
import { Upload, Sparkles, Wand2 } from 'lucide-react'
import { putAsset } from '../db'
import { generateImage } from '../generator'
import { useNode } from '../nodes/useNode'
import { Chip, PromptArea, SelectField, PanelLabel } from './panel-parts'
import { CanvasRefPicker } from './CanvasRefPicker'
import { Thumb } from './Thumb'
import type { CanvoNodeData } from '../types'

const STYLES = ['写实', '动漫', '油画', '赛博朋克']
const PALETTES = ['暖色', '冷色', '黑白', '高饱和']
const COMPOSITIONS = ['居中', '三分法', '对称']
const PRESETS = [
  '一位戴花环的少女，柔和自然光，写实风格',
  '未来城市夜景，霓虹灯光，赛博朋克',
  '极简产品海报，纯色背景，高级感',
]

interface Props {
  id: string
  data: CanvoNodeData
}

/** 图片节点关联编辑面板：随节点展示，配置生成参数并回填结果 */
export function ImageEditorPanel({ id, data }: Props) {
  const { updateData } = useNode(id)
  const fileRef = useRef<HTMLInputElement>(null)

  const style = (data.style as string) ?? ''
  const palette = (data.palette as string) ?? ''
  const composition = (data.composition as string) ?? ''
  const refs = data.refs ?? []
  const results = data.results ?? []

  const appendPrompt = (frag: string) => {
    const cur = (data.prompt ?? '').trim()
    updateData({ prompt: cur ? `${cur}，${frag}` : frag })
  }

  const onUpload = async (file: File) => {
    const assetId = await putAsset(file, file.type)
    updateData({ assetId, mime: file.type })
  }

  const onGenerate = async () => {
    if (data.generating) return
    updateData({ generating: true })
    try {
      const prompt = [data.prompt, style, palette, composition]
        .filter(Boolean)
        .join('，')
      const blobs = await generateImage({
        prompt,
        ratio: data.ratio ?? '1:1',
        resolution: data.resolution ?? '1K',
        count: data.count ?? 1,
      })
      const ids: string[] = []
      for (const b of blobs) ids.push(await putAsset(b, 'image/png'))
      updateData({ results: ids, assetId: ids[0], mime: 'image/png', generating: false })
    } catch (e) {
      window.alert(`生成失败：${(e as Error).message}`)
      updateData({ generating: false })
    }
  }

  return (
    <div className="node-panel nodrag">
      <div className="panel-chips">
        <SelectField
          label="风格"
          value={style}
          options={['', ...STYLES]}
          onChange={(v) => updateData({ style: v })}
        />
        <SelectField
          label="配色"
          value={palette}
          options={['', ...PALETTES]}
          onChange={(v) => updateData({ palette: v })}
        />
        <SelectField
          label="构图"
          value={composition}
          options={['', ...COMPOSITIONS]}
          onChange={(v) => updateData({ composition: v })}
        />
      </div>

      <PromptArea
        value={data.prompt ?? ''}
        placeholder="描述你想生成的图片…"
        onChange={(v) => updateData({ prompt: v })}
      />

      <div className="panel-row">
        <button type="button" className="chip" onClick={() => fileRef.current?.click()}>
          <Upload size={12} /> 上传本地图片
        </button>
        <CanvasRefPicker
          excludeId={id}
          onPickText={(text) => appendPrompt(text)}
          onPickImage={(assetId) =>
            updateData({ refs: [...refs, assetId] })
          }
        />
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) onUpload(f)
          e.target.value = ''
        }}
      />

      {refs.length > 0 && (
        <div className="thumb-row">
          {refs.map((r) => (
            <Thumb
              key={r}
              assetId={r}
              onRemove={() => updateData({ refs: refs.filter((x) => x !== r) })}
            />
          ))}
        </div>
      )}

      <PanelLabel>预设提示词</PanelLabel>
      <div className="panel-chips wrap">
        {PRESETS.map((p) => (
          <Chip key={p} onClick={() => updateData({ prompt: p })}>
            <Wand2 size={12} /> {p.slice(0, 8)}…
          </Chip>
        ))}
      </div>

      <div className="panel-chips">
        <SelectField
          label="模型"
          value={data.model ?? 'Seedream'}
          options={['Seedream', 'Seedream Lite', 'Seedream 4K']}
          onChange={(v) => updateData({ model: v })}
        />
        <SelectField
          label="比例"
          value={data.ratio ?? '1:1'}
          options={['1:1', '16:9', '9:16', '4:3', '3:4']}
          onChange={(v) => updateData({ ratio: v })}
        />
        <SelectField
          label="分辨率"
          value={data.resolution ?? '1K'}
          options={['1K', '2K', '4K']}
          onChange={(v) => updateData({ resolution: v })}
        />
        <SelectField
          label="数量"
          value={String(data.count ?? 1)}
          options={['1', '2', '4']}
          onChange={(v) => updateData({ count: Number(v) })}
        />
      </div>

      {results.length > 0 && (
        <div className="thumb-row">
          {results.map((r) => (
            <Thumb
              key={r}
              assetId={r}
              active={r === data.assetId}
              onClick={() => updateData({ assetId: r, mime: 'image/png' })}
            />
          ))}
        </div>
      )}

      <button
        type="button"
        className="gen-btn"
        disabled={data.generating}
        onClick={onGenerate}
      >
        <Sparkles size={14} />
        {data.generating ? '生成中…' : '生成图片'}
      </button>
    </div>
  )
}
