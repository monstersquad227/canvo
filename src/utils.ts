/** 相对时间描述，如「54 分钟前编辑」 */
export function formatRelative(ts: number): string {
  const diff = Date.now() - ts
  const min = Math.floor(diff / 60000)
  if (min < 1) return '刚刚编辑'
  if (min < 60) return `${min} 分钟前编辑`
  const hour = Math.floor(min / 60)
  if (hour < 24) return `${hour} 小时前编辑`
  const day = Math.floor(hour / 24)
  if (day === 1) {
    const d = new Date(ts)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `昨天 ${pad(d.getHours())}:${pad(d.getMinutes())}`
  }
  const d = new Date(ts)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} 编辑`
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
