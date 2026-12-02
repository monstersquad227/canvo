import { useNavigate } from 'react-router-dom'
import { Shapes, Plus, ArrowLeft, LayoutDashboard } from 'lucide-react'

export interface TabItem {
  id: string
  name: string
}

interface EditorTopbarProps {
  name: string
  onRename: (name: string) => void
  tabs: TabItem[]
  activeId: string
  onSwitch: (id: string) => void
  onNewTab: () => void
}

/** 顶部工具栏：Logo + 可编辑项目名 + 画布 Tab + 新增 Tab + 管理入口 */
export function EditorTopbar({
  name,
  onRename,
  tabs,
  activeId,
  onSwitch,
  onNewTab,
}: EditorTopbarProps) {
  const navigate = useNavigate()

  return (
    <div className="editor-topbar">
      <button className="topbar-logo" title="返回创作首页" onClick={() => navigate('/create')}>
        <Shapes size={17} />
      </button>
      <button className="btn btn-ghost topbar-back" onClick={() => navigate('/create')}>
        <ArrowLeft size={14} />
      </button>

      <input
        className="editor-title"
        value={name}
        onChange={(e) => onRename(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
        }}
        onBlur={(e) => onRename(e.target.value.trim() || '未命名画布')}
      />

      <div className="canvas-tabs">
        {tabs.map((t) => (
          <button
            key={t.id}
            className={`canvas-tab ${t.id === activeId ? 'active' : ''}`}
            onClick={() => onSwitch(t.id)}
            title={t.name}
          >
            {t.name}
          </button>
        ))}
        <button className="canvas-tab add-tab" onClick={onNewTab} title="新增画布 Tab">
          <Plus size={14} />
        </button>
      </div>

      <button
        className="btn btn-ghost topbar-manage"
        onClick={() => navigate('/projects')}
        title="画布管理"
      >
        <LayoutDashboard size={14} /> 管理
      </button>
    </div>
  )
}
