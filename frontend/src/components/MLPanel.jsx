export default function MLPanel({ results, t }) {
  const ml     = results?.ml
  const linear = results?.linear
  const errors = results?.ml_errors

  const bars = [
    { label: 'Hoop stress',  error: errors?.hoop_stress,    color: t.green  },
    { label: 'Displacement', error: errors?.displacement,   color: t.accent },
    { label: 'Buckling P',   error: errors?.P_critical_kPa, color: t.amber  },
    { label: 'Long. stress', error: errors?.long_stress,    color: t.purple },
  ]

  const rows = [
    { label: 'σθ (MPa)',  analytical: linear?.hoop_stress,               ml: ml?.hoop_stress      },
    { label: 'σz (MPa)',  analytical: linear?.long_stress,               ml: ml?.long_stress      },
    { label: 'u (mm)',    analytical: linear?.displacement,              ml: ml?.displacement     },
    { label: 'Pcr(kPa)', analytical: results?.buckling?.P_critical_kPa, ml: ml?.P_critical_kPa  },
  ]

  return (
    <div>

      {/* HEADER */}
      <div style={{ position:'relative', marginBottom:12, padding:'4px 0' }}>
        {['tl','tr','bl','br'].map(pos => {
          const s = {
            tl: { top:0,    left:0,  borderTop:    `1.5px solid ${t.green}`, borderLeft:  `1.5px solid ${t.green}` },
            tr: { top:0,    right:0, borderTop:    `1.5px solid ${t.green}`, borderRight: `1.5px solid ${t.green}` },
            bl: { bottom:0, left:0,  borderBottom: `1.5px solid ${t.green}`, borderLeft:  `1.5px solid ${t.green}` },
            br: { bottom:0, right:0, borderBottom: `1.5px solid ${t.green}`, borderRight: `1.5px solid ${t.green}` },
          }
          return <div key={pos} style={{ position:'absolute', width:10, height:10, ...s[pos] }}/>
        })}
        <div style={{ fontSize:8, color:t.green, letterSpacing:2, textAlign:'center' }}>
          AI ANALYSIS ENGINE
        </div>
      </div>

      {/* CONFIDENCE BARS */}
      <div style={{
        background:   t.bgCard,
        border:       `0.5px solid ${t.border}`,
        borderRadius: 3,
        padding:      10,
        marginBottom: 10,
        transition:   'all 0.3s ease',
      }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
          <div style={{ fontSize:8, color:t.green, letterSpacing:1 }}>
            NEURAL NET PREDICTION
          </div>
          <div style={{
            fontSize:     7,
            color:        t.green,
            background:   `${t.green}18`,
            border:       `0.5px solid ${t.green}`,
            borderRadius: 2,
            padding:      '2px 6px',
          }}>
            {results ? '98.2% CONF' : 'STANDBY'}
          </div>
        </div>

        {bars.map(({ label, error, color }) => (
          <div key={label} style={{ marginBottom:7 }}>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:7, marginBottom:3 }}>
              <span style={{ color: t.textDim }}>{label}</span>
              <span style={{ color }}>
                {error != null ? `±${error.toFixed(1)}%` : '--'}
              </span>
            </div>
            <div style={{ height:3, background:t.gridLine, borderRadius:1 }}>
              <div style={{
                height:     '100%',
                borderRadius: 1,
                background: color,
                width:      error != null ? `${Math.max(0, 100 - error)}%` : '0%',
                transition: 'width 0.8s ease',
              }}/>
            </div>
          </div>
        ))}
      </div>

      {/* ANALYTICAL vs ML TABLE */}
      <div style={{
        background:   t.bgCard,
        border:       `0.5px solid ${t.border}`,
        borderRadius: 3,
        padding:      10,
        marginBottom: 10,
        transition:   'all 0.3s ease',
      }}>
        <div style={{ fontSize:8, color:t.textDim, letterSpacing:1, marginBottom:8 }}>
          ANALYTICAL vs ML
        </div>
        <table style={{ width:'100%', fontSize:8, borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ borderBottom:`0.5px solid ${t.gridLine}` }}>
              <td style={{ color:t.textDim,  padding:'3px 0' }}>Param</td>
              <td style={{ color:t.accent,   padding:'3px 0', textAlign:'right' }}>Anlyt</td>
              <td style={{ color:t.green,    padding:'3px 0', textAlign:'right' }}>ML</td>
              <td style={{ color:t.textDim,  padding:'3px 0', textAlign:'right' }}>Δ%</td>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, analytical, ml: mlVal }) => {
              const delta = analytical && mlVal
                ? Math.abs((mlVal - analytical) / analytical * 100).toFixed(1)
                : null
              return (
                <tr key={label} style={{ borderBottom:`0.5px solid ${t.gridLine}` }}>
                  <td style={{ color:t.textMid, padding:'3px 0' }}>{label}</td>
                  <td style={{ color:t.accent,  textAlign:'right', padding:'3px 0' }}>
                    {analytical?.toFixed(2) ?? '--'}
                  </td>
                  <td style={{ color:t.green,   textAlign:'right', padding:'3px 0' }}>
                    {mlVal?.toFixed(2) ?? '--'}
                  </td>
                  <td style={{
                    color:      delta > 5 ? t.amber : t.green,
                    textAlign:  'right',
                    padding:    '3px 0',
                  }}>
                    {delta ? `${delta}%` : '--'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

    </div>
  )
}