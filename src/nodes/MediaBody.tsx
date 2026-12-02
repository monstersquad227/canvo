import { useRef } from 'react'
import { Upload, RefreshCw } from 'lucide-react'
import { putAsset } from '../db'
import { useAssetUrl } from '../hooks'
import type { CanvoNodeData, NodeKind } from '../types'

interface MediaBodyProps {
  kind: NodeKind
  data: CanvoNodeData
  onAsset: (assetId: string, mime: string) => void
}

/** 图片 / 视频节点主体：预览或上传占位 */
export function MediaBody({ kind, data, onAsset }: MediaBodyProps) {
  const url = useAssetUrl(data.assetId)
  const inputRef = useRef<HTMLInputElement>(null)
  const isVideo = kind === 'video'

  return (
    <div className="media-body">
      {data.generating ? (
        <div className="media-placeholder">
          <RefreshCw size={20} className="spin" />
          <span>正在生成{isVideo ? '视频' : '图片'}…</span>
        </div>
      ) : url ? (
        isVideo ? (
          <video src={url} controls className="nodrag" />
        ) : (
          <img src={url} alt="" draggable={false} />
        )
      ) : (
        <div className="media-placeholder">
          <span>尚未{isVideo ? '生成或上传视频' : '生成或上传图片'}</span>
          <button className="upload-btn nodrag" onClick={() => inputRef.current?.click()}>
            <Upload size={13} /> 上传本地{isVideo ? '视频' : '图片'}
          </button>
        </div>
      )}
      {url && !data.generating && (
        <button
          className="upload-btn nodrag media-replace"
          onClick={() => inputRef.current?.click()}
        >
          替换
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={isVideo ? 'video/*' : 'image/*'}
        style={{ display: 'none' }}
        className="nodrag"
        onChange={async (e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (!f) return
          const assetId = await putAsset(f, f.type)
          onAsset(assetId, f.type)
        }}
      />
    </div>
  )
}
