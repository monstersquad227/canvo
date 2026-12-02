import { useEffect, useState } from 'react'
import { getAsset } from './db'

/** 依据 assetId 从 IndexedDB 读取二进制并生成 objectURL，卸载时自动释放 */
export function useAssetUrl(assetId?: string): string | undefined {
  const [url, setUrl] = useState<string | undefined>(undefined)

  useEffect(() => {
    let objectUrl: string | undefined
    let cancelled = false

    if (!assetId) {
      setUrl(undefined)
      return
    }

    getAsset(assetId).then((asset) => {
      if (cancelled || !asset) return
      objectUrl = URL.createObjectURL(asset.blob)
      setUrl(objectUrl)
    })

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [assetId])

  return url
}
