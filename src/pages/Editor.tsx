import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  useReactFlow,
  type Connection,
  type Edge,
  type NodeChange,
  type EdgeChange,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { createCanvas, getCanvas, listCanvases, saveCanvas, uid } from '../db'
import { nodeTypes } from '../nodes'
import type { CanvoNode, CanvoNodeData, NodeKind } from '../types'
import { EditorTopbar, type TabItem } from '../editor/EditorTopbar'
import { LeftToolbar } from '../editor/LeftToolbar'
import { CanvasToolbar, type CanvasTool } from '../editor/CanvasToolbar'
import { AgentEntry } from '../editor/AgentEntry'
import { EmptyCanvas } from '../editor/EmptyCanvas'
import { NodeCreateMenu } from '../editor/NodeCreateMenu'
import { NodePanelHost } from '../editor/NodePanelHost'

const DEFAULT_SIZE: Record<NodeKind, { width: number; height: number }> = {
  text: { width: 260, height: 160 },
  image: { width: 300, height: 240 },
  video: { width: 340, height: 240 },
}

interface CreateMenuState {
  x: number
  y: number
  flow: { x: number; y: number }
}

function EditorCanvas({ id }: { id: string }) {
  const navigate = useNavigate()
  const { screenToFlowPosition, addNodes } = useReactFlow()
  const [nodes, setNodes] = useState<CanvoNode[]>([])
  const [edges, setEdges] = useState<Edge[]>([])
  const [name, setName] = useState('未命名画布')
  const [tabs, setTabs] = useState<TabItem[]>([])
  const [ready, setReady] = useState(false)
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved')
  const [tool, setTool] = useState<CanvasTool>('select')
  const [createMenu, setCreateMenu] = useState<CreateMenuState | null>(null)
  const saveTimer = useRef<number | null>(null)
  const flowWrapRef = useRef<HTMLDivElement>(null)

  // 载入画布与 Tab 列表
  useEffect(() => {
    let cancelled = false
    Promise.all([getCanvas(id), listCanvases()]).then(([record, all]) => {
      if (cancelled) return
      if (!record) {
        navigate('/create', { replace: true })
        return
      }
      setNodes(record.nodes ?? [])
      setEdges(record.edges ?? [])
      setName(record.name)
      setTabs(all.map((c) => ({ id: c.id, name: c.name })))
      setReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [id, navigate])

  // 变更后防抖持久化
  useEffect(() => {
    if (!ready) return
    setSaveState('saving')
    if (saveTimer.current) window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(async () => {
      await saveCanvas(id, { nodes, edges, name })
      setSaveState('saved')
    }, 400)
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current)
    }
  }, [nodes, edges, name, ready, id])

  const onNodesChange = useCallback(
    (changes: NodeChange<CanvoNode>[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [],
  )
  const onEdgesChange = useCallback(
    (changes: EdgeChange<Edge>[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [],
  )
  const onConnect = useCallback(
    (conn: Connection) => setEdges((eds) => addEdge(conn, eds)),
    [],
  )

  const buildData = (kind: NodeKind): CanvoNodeData => ({
    kind,
    width: DEFAULT_SIZE[kind].width,
    height: DEFAULT_SIZE[kind].height,
    ...(kind === 'text' ? { text: '' } : {}),
  })

  const addNodeAt = useCallback(
    (kind: NodeKind, position: { x: number; y: number }) => {
      addNodes({
        id: uid('n_'),
        type: kind,
        position,
        data: buildData(kind),
      } as CanvoNode)
    },
    [addNodes],
  )

  const addNodeAtCenter = useCallback(
    (kind: NodeKind) => {
      const center = screenToFlowPosition({
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
      })
      addNodeAt(kind, center)
    },
    [addNodeAt, screenToFlowPosition],
  )

  // 双击画布空白处唤起创建菜单
  const onPaneDoubleClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement
    if (!target.closest('.react-flow__pane')) return
    const flow = screenToFlowPosition({ x: e.clientX, y: e.clientY })
    setCreateMenu({ x: e.clientX, y: e.clientY, flow })
  }

  const handleRename = (next: string) => {
    setName(next)
    setTabs((ts) => ts.map((t) => (t.id === id ? { ...t, name: next } : t)))
  }

  const handleNewTab = async () => {
    const record = await createCanvas('未命名画布')
    navigate(`/canvas/${record.id}`)
  }

  const isEmpty = ready && nodes.length === 0

  return (
    <div className="editor">
      <EditorTopbar
        name={name}
        onRename={handleRename}
        tabs={tabs}
        activeId={id}
        onSwitch={(tid) => navigate(`/canvas/${tid}`)}
        onNewTab={handleNewTab}
      />

      <div className="editor-body">
        <LeftToolbar nodes={nodes} />

        <div className="flow-wrap" ref={flowWrapRef} onDoubleClick={onPaneDoubleClick}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            fitView
            minZoom={0.2}
            maxZoom={4}
            deleteKeyCode={['Backspace', 'Delete']}
            connectOnClick={tool === 'connect'}
            nodesDraggable={tool !== 'connect'}
            defaultEdgeOptions={{ type: 'smoothstep' }}
          >
            <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#26262a" />
          </ReactFlow>

          {isEmpty && <EmptyCanvas onCreate={addNodeAtCenter} />}

          <NodePanelHost nodes={nodes} containerRef={flowWrapRef} />

          <CanvasToolbar tool={tool} onToolChange={setTool} />
          <AgentEntry />

          {createMenu && (
            <NodeCreateMenu
              x={createMenu.x}
              y={createMenu.y}
              onClose={() => setCreateMenu(null)}
              onCreate={(kind) => {
                addNodeAt(kind, createMenu.flow)
                setCreateMenu(null)
              }}
            />
          )}
        </div>
      </div>

      <div className="editor-status">
        <span>{saveState === 'saving' ? '保存中…' : '已保存'}</span>
        <span>{nodes.length} 个节点</span>
      </div>
    </div>
  )
}

export default function Editor() {
  const { id } = useParams<{ id: string }>()
  if (!id) return null
  return (
    <ReactFlowProvider>
      <EditorCanvas id={id} />
    </ReactFlowProvider>
  )
}
