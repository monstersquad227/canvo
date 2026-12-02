import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'

/** 带固定侧边栏的应用外壳：侧边栏固定，主内容区独立滚动 */
export function AppLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
