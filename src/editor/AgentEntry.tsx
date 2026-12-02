import { useState } from 'react'
import { Sparkles, Send } from 'lucide-react'

/** 右下角创作 Agent 入口（预留） */
export function AgentEntry() {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')

  return (
    <div className="agent-entry">
      {open && (
        <div className="agent-pop">
          <div className="agent-pop-title">
            <Sparkles size={14} /> 创作 Agent
          </div>
          <textarea
            className="nodrag"
            value={text}
            placeholder="描述你的创作需求，Agent 将自动创建节点、组织素材…（即将上线）"
            onChange={(e) => setText(e.target.value)}
          />
          <button className="gen-btn" disabled title="即将上线">
            <Send size={13} /> 发送
          </button>
        </div>
      )}
      <button
        className={`agent-btn ${open ? 'open' : ''}`}
        title="创作 Agent"
        onClick={() => setOpen((v) => !v)}
      >
        <Sparkles size={18} />
      </button>
    </div>
  )
}
