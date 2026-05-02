export default function BucklingPanel({ results, t }) {
  const b      = results?.buckling
  const inputs = results?.inputs

  const percent = b && inputs
    ? Math.min((inputs.delta_P / b.P_critical_kPa) * 100, 100)
    : 0

  const rows = [
    { label: 'P_critical', value: b ? `${b.P_critical_kPa} kPa` : '--',          color: t.amber  },
    { label: 'Current ΔP', value: b && inputs ? `${inputs.delta_P} kPa` : '--',   color: t.green  },
    { label: 'Margin',     value: b ? `+${b.buckle_margin.toFixed(1)} kPa` : '--', color: t.text   },
    { label: 'Buckle SF',  value: b ? b.SF_buckle.toFixed(2) : '--',               color: t.text   },
    { label: 'Status',     value: b ? b.failure_mode : '--',
      color: b?.failure_mode === 'SAFE' ? t.green : t.red },
    { label: 'Theory',     value: 'Batdorf',                                       color: t.textDim },
  ]

  return (
    <div style={{
      background:   t.bgCard,
      border:       `0.5px solid ${t.border}`,
      borderLeft:   `2px solid ${t.amber}`,
      borderRadius: 3,
      padding:      10,
      marginBottom: 10,
      transition:   'all 0.3s ease',
    }}>
      <div style={{ fontSize:8, color:t.amber, letterSpacing:1, marginBottom:8 }}>
        BUCKLING ANALYSIS
      </div>

      {rows.map(({ label, value, color }) => (
        <div key={label} style={{
          display:        'flex',
          justifyContent: 'space-between',
          padding:        '4px 0',
          borderBottom:   `0.5px solid ${t.gridLine}`,
          fontSize:       8,
        }}>
          <span style={{ color: t.textDim }}>{label}</span>
          <span style={{ color }}>{value}</span>
        </div>
      ))}

      {/* PRESSURE MARGIN BAR */}
      <div style={{ marginTop:10 }}>
        <div style={{ fontSize:7, color:t.textDim, marginBottom:3, letterSpacing:1 }}>
          PRESSURE MARGIN
        </div>
        <div style={{
          position:     'relative',
          height:       6,
          background:   t.gridLine,
          borderRadius: 1,
          overflow:     'hidden',
        }}>
          <div style={{
            width:        `${percent}%`,
            height:       '100%',
            background:   `linear-gradient(to right, ${t.green}, ${t.amber})`,
            borderRadius: 1,
            transition:   'width 0.8s ease',
          }}/>
        </div>
        <div style={{
          display:        'flex',
          justifyContent: 'space-between',
          fontSize:       6,
          color:          t.textDim,
          marginTop:      2,
        }}>
          <span>0</span>
          <span style={{ color: t.green }}>
            {inputs ? `${inputs.delta_P} kPa` : ''}
          </span>
          <span style={{ color: t.amber }}>
            {b ? `${b.P_critical_kPa} kPa` : ''}
          </span>
        </div>
      </div>

    </div>
  )
}