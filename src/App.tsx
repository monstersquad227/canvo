import { Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from './components/AppLayout'
import CreateHome from './pages/CreateHome'
import Projects from './pages/Projects'
import Assets from './pages/Assets'
import Editor from './pages/Editor'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/create" replace />} />
        <Route path="/create" element={<CreateHome />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/assets" element={<Assets />} />
      </Route>
      <Route path="/canvas/:id" element={<Editor />} />
    </Routes>
  )
}
