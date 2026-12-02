import { useAssetUrl } from '../hooks'

interface ThumbProps {
  assetId: string
  active?: boolean
  onClick?: () => void
  onRemove?: () => void
}

/** 资源缩略图（图片），用于参考图 / 生成结果展示 */
export function Thumb({ assetId, active, onClick, onRemove }: ThumbProps) {
  const url = useAssetUrl(assetId)
  return (
    <div className={`thumb ${active ? 'active' : ''}`} onClick={onClick}>
      {url ? <img src={url} alt="" draggable={false} /> : <div className="thumb-loading" />}
      {onRemove && (
        <button
          type="button"
          className="thumb-remove nodrag"
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
        >
          ✕
        </button>
      )}
    </div>
  )
}
