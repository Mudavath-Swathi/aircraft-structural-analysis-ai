export default function FailureBanner({ buckling, t }) {
  if (!buckling) return null

  const isWarning = buckling.failure_mode !== 'SAFE'
  const color = isWarning ? t.red : t.amber
  const bg    = isWarning ? `${t.red}12` : `${t.amber}12`

  return (
    <div style={{
      position:       'relative',
      background:     bg,
      border:         `0.5px solid ${color}`,
      borderLeft:     `3px solid ${color}`,
      borderRadius:   3,
      padding:        '10px 14px',
      marginBottom:   12,
      display:        'flex',
      justifyContent: 'space-between',
      alignItems:     'center',
      transition:     'all 0.3s ease',
    }}>
      <div style={{ position:'absolute', top:0, right:0, width:12, height:12,
        borderTop:`1.5px solid ${color}`, borderRight:`1.5px solid ${color}` }}/>
      <div style={{ position:'absolute', bottom:0, right:0, width:12, height:12,
        borderBottom:`1.5px solid ${color}`, borderRight:`1.5px solid ${color}` }}/>

      <div>
        <div style={{ fontSize:8, color, letterSpacing:2, marginBottom:4 }}>
          ⚠ NONLINEAR FAILURE ANALYSIS — BATDORF SHELL BUCKLING THEORY
        </div>
        <div style={{ fontSize:13, color:t.text, fontWeight:500 }}>
          Status: {buckling.failure_mode} — {buckling.fails_first} failure first
        </div>
        <div style={{ fontSize:8, color:t.textDim, marginTop:3, letterSpacing:1 }}>
          P_critical = {buckling.P_critical_kPa} kPa ·
          Buckle SF = {buckling.SF_buckle.toFixed(2)} ·
          Margin = {buckling.buckle_margin.toFixed(1)} kPa
        </div>
      </div>

      <div style={{
        textAlign:   'right',
        paddingLeft: 14,
        borderLeft:  `0.5px solid ${t.border}`,
      }}>
        <div style={{ fontSize:8, color:t.textDim, letterSpacing:1, marginBottom:2 }}>
          P_CRITICAL
        </div>
        <div style={{ fontSize:24, color, fontWeight:500, lineHeight:1 }}>
          {buckling.P_critical_kPa}
        </div>
        <div style={{ fontSize:8, color:t.textDim }}>kPa</div>
      </div>
    </div>
  )
}