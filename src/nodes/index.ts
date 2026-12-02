import type { NodeTypes } from '@xyflow/react'
import { TextNode } from './TextNode'
import { ImageNode } from './ImageNode'
import { VideoNode } from './VideoNode'

export const nodeTypes: NodeTypes = {
  text: TextNode,
  image: ImageNode,
  video: VideoNode,
}
