import { useEffect, useState } from 'react'
import { Image as ImageIcon, Film, FileBox } from 'lucide-react'
import { listAssets } from '../db'
import { useAssetUrl } from '../hooks'
import { formatBytes } from '../utils'
import type { AssetRecord } from '../types'

function AssetCard({ asset }: { asset: AssetRecord }) {
  const url = useAssetUrl(asset.id)
  const isImage = asset.type.startsWith('image/')
  const isVideo = asset.type.startsWith('video/')

  return (
    <div className="asset-card">
      <div className="asset-thumb">
        {isImage && url ? (
          <img src={url} alt="" draggable={false} />
        ) : isVideo && url ? (
          <video src={url} muted preload="metadata" />
        ) : (
          <FileBox size={28} />
        )}
      </div>
      <div className="card-info">
        <span className="card-name">
          {isImage ? <ImageIcon size={13} /> : isVideo ? <Film size={13} /> : <FileBox size={13} />}
          {isImage ? '图片' : isVideo ? '视频' : '文件'}
        </span>
        <span className="card-time">
          {asset.type || '未知类型'} · {formatBytes(asset.blob.size)}
        </span>
      </div>
    </div>
  )
}

/** 「资产」页：展示已上传到本地的图片 / 视频资源 */
export default function Assets() {
  const [assets, setAssets] = useState<AssetRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listAssets().then((list) => {
      setAssets(list)
      setLoading(false)
    })
  }, [])

  return (
    <div className="page">
      <div className="page-head">
        <h2 className="page-title">资产</h2>
      </div>

      {loading ? (
        <div className="empty">加载中…</div>
      ) : assets.length === 0 ? (
        <div className="empty">
          还没有任何资产。在画布中上传图片或视频后，会在这里统一管理。
        </div>
      ) : (
        <div className="asset-grid">
          {assets.map((a) => (
            <AssetCard key={a.id} asset={a} />
          ))}
        </div>
      )}
    </div>
  )
}
