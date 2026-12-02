import type { Node, Edge } from '@xyflow/react'

export type NodeKind = 'text' | 'image' | 'video'

/** 画布元信息（用于首页列表展示） */
export interface CanvasMeta {
  id: string
  name: string
  createdAt: number
  updatedAt: number
  nodeCount: number
}

/** 完整画布记录（含节点与连线，二进制资源单独存于 assets 表） */
export interface CanvasRecord extends CanvasMeta {
  nodes: CanvoNode[]
  edges: Edge[]
}

/** 节点数据：文字内容 / 媒体资源引用 / 尺寸 / 生成参数 */
export type CanvoNodeData = {
  kind: NodeKind
  /** 节点显示名称（可重命名） */
  name?: string
  /** 文字节点内容 */
  text?: string
  /** 图片/视频节点关联的 assets 表主键 */
  assetId?: string
  /** 媒体原始 MIME，用于渲染判断 */
  mime?: string
  width: number
  height?: number
  /** 生成提示词 */
  prompt?: string
  /** 生成模型 */
  model?: string
  /** 画面比例，如 1:1 / 16:9 */
  ratio?: string
  /** 分辨率档位 */
  resolution?: string
  /** 图片生成数量 */
  count?: number
  /** 视频时长（秒） */
  duration?: number
  /** 参考图 assetId 列表 */
  refs?: string[]
  /** 生成结果 assetId 列表 */
  results?: string[]
  /** 是否正在生成 */
  generating?: boolean
  [key: string]: unknown
}

export type CanvoNode = Node<CanvoNodeData>

/** assets 表记录：存放图片/视频二进制 */
export interface AssetRecord {
  id: string
  blob: Blob
  type: string
}
