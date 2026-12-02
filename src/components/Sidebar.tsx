import { NavLink } from 'react-router-dom'
import { PenLine, FolderKanban, Package, Settings, Shapes } from 'lucide-react'

const NAV_ITEMS = [
  { to: '/create', label: '创作', icon: PenLine },
  { to: '/projects', label: '项目', icon: FolderKanban },
  { to: '/assets', label: '资产', icon: Package },
]

/** 固定左侧导航栏：Logo + 菜单 + 底部用户区 */
export function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <Shapes size={18} />
        </div>
        <span className="sidebar-title">Canvo</span>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar-item ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="avatar">C</div>
          <span className="sidebar-user-name">本地创作者</span>
        </div>
        <button className="icon-btn" title="个人设置">
          <Settings size={16} />
        </button>
      </div>
    </aside>
  )
}
