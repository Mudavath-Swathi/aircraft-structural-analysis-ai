import { useEffect, useRef } from 'react'

export default function SystemLog({ logs, t }) {
  const ref = useRef(null)

  const colors = {
    info:    t.textDim,
    success: t.green,
    warn:    t.amber,
    error:   t.red,
  }

  useEffect(() => {
    if (ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight
    }
  }, [logs])

  return (
    <div>
      <div style={{ fontSize:7, color:t.textDim, letterSpacing:1, marginBottom:5 }}>
        SYSTEM LOG
      </div>
      <div ref={ref} style={{
        background:   t.innerBg,
        border:       `0.5px solid ${t.border}`,
        borderRadius: 3,
        padding:      8,
        fontSize:     7,
        lineHeight:   1.9,
        maxHeight:    130,
        overflowY:    'auto',
        transition:   'all 0.3s ease',
      }}>
        {logs.map((log, i) => (
          <div key={i} style={{ color: colors[log.type] || t.textDim }}>
            [{log.time || '00:00:00'}] {log.msg}
          </div>
        ))}
      </div>
    </div>
  )
}