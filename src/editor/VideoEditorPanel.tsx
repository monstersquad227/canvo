import { useRef } from 'react'
import { Upload, Sparkles, Clapperboard } from 'lucide-react'
import { putAsset } from '../db'
import { generateVideo } from '../generator'
import { useNode } from '../nodes/useNode'
import { PromptArea, SelectField } from './panel-parts'
import { CanvasRefPicker } from './CanvasRefPicker'
import { Thumb } from './Thumb'
import type { CanvoNodeData } from '../types'

interface Props {
  id: string
  data: CanvoNodeData
}

/** 视频节点关联编辑面板：提示词 / 参考素材 / 模型与参数 / 生成回填 */
export function VideoEditorPanel({ id, data }: Props) {
  const { updateData } = useNode(id)
  const fileRef = useRef<HTMLInputElement>(null)
  const refs = data.refs ?? []

  const appendPrompt = (frag: string) => {
    const cur = (data.prompt ?? '').trim()
    updateData({ prompt: cur ? `${cur}，${frag}` : frag })
  }

  const onGenerate = async () => {
    if (data.generating) return
    updateData({ generating: true })
    try {
      const blob = await generateVideo({
        prompt: data.prompt ?? '',
        ratio: data.ratio ?? '16:9',
        resolution: data.resolution ?? '720p',
        duration: data.duration ?? 3,
      })
      const assetId = await putAsset(blob, 'video/webm')
      updateData({ assetId, mime: 'video/webm', generating: false })
    } catch (e) {
      window.alert(`生成失败：${(e as Error).message}`)
      updateData({ generating: false })
    }
  }

  return (
    <div className="node-panel nodrag">
      <PromptArea
        value={data.prompt ?? ''}
        placeholder="描述你想生成的视频…"
        onChange={(v) => updateData({ prompt: v })}
      />

      <div className="panel-row">
        <button type="button" className="chip" onClick={() => fileRef.current?.click()}>
          <Upload size={12} /> 上传参考图
        </button>
        <CanvasRefPicker
          excludeId={id}
          onPickText={(text) => appendPrompt(text)}
          onPickImage={(assetId) => updateData({ refs: [...refs, assetId] })}
        />
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={async (e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (!f) return
          const assetId = await putAsset(f, f.type)
          updateData({ refs: [...refs, assetId] })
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

      <div className="panel-chips">
        <SelectField
          label="模型"
          value={data.model ?? 'Seedance'}
          options={['Seedance', 'Wan 3.0', 'MAGI-2']}
          onChange={(v) => updateData({ model: v })}
        />
        <SelectField
          label="时长"
          value={`${data.duration ?? 3}s`}
          options={['3s', '5s', '6s']}
          onChange={(v) => updateData({ duration: Number(v.replace('s', '')) })}
        />
        <SelectField
          label="比例"
          value={data.ratio ?? '16:9'}
          options={['16:9', '9:16', '1:1']}
          onChange={(v) => updateData({ ratio: v })}
        />
        <SelectField
          label="分辨率"
          value={data.resolution ?? '720p'}
          options={['480p', '720p', '1080p']}
          onChange={(v) => updateData({ resolution: v })}
        />
      </div>

      <button
        type="button"
        className="gen-btn"
        disabled={data.generating}
        onClick={onGenerate}
      >
        {data.generating ? <Clapperboard size={14} className="spin" /> : <Sparkles size={14} />}
        {data.generating ? '生成中…' : '生成视频'}
      </button>
    </div>
  )
}
