export default function StressContour({ image, results, loading, t }) {
  const inputs = results?.inputs

  const hudCorners = [
    { top:0,    left:0,  borderTop:    `2px solid ${t.accent}`, borderLeft:   `2px solid ${t.accent}` },
    { top:0,    right:0, borderTop:    `2px solid ${t.accent}`, borderRight:  `2px solid ${t.accent}` },
    { bottom:0, left:0,  borderBottom: `2px solid ${t.accent}`, borderLeft:   `2px solid ${t.accent}` },
    { bottom:0, right:0, borderBottom: `2px solid ${t.accent}`, borderRight:  `2px solid ${t.accent}` },
  ]

  return (
    <div style={{
      position:       'relative',
      background:     t.innerBg,
      border:         `0.5px solid ${t.border}`,
      borderRadius:   3,
      height:         210,
      marginBottom:   12,
      overflow:       'hidden',
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'center',
      transition:     'all 0.3s ease',
    }}>

      {/* HUD CORNERS */}
      {hudCorners.map((s, i) => (
        <div key={i} style={{ position:'absolute', width:16, height:16, ...s }}/>
      ))}

      {/* TOP LEFT LABEL */}
      <div style={{
        position:      'absolute',
        top:           8,
        left:          18,
        fontSize:      8,
        color:         t.accent,
        letterSpacing: 2,
      }}>
        HOOP STRESS CONTOUR · {inputs?.material?.toUpperCase() || 'AL-7075-T6'}
      </div>

      {/* TOP RIGHT INFO */}
      {inputs && (
        <div style={{
          position:      'absolute',
          top:           8,
          right:         20,
          fontSize:      7,
          color:         t.textDim,
          letterSpacing: 1,
          textAlign:     'right',
        }}>
          R:{inputs.radius}mm · t:{inputs.thickness}mm · ΔP:{inputs.delta_P}kPa
        </div>
      )}

      {/* MAIN CONTENT */}
      {loading ? (
        <div style={{ color:t.textDim, fontSize:9, letterSpacing:2 }}>
          ⏳ GENERATING 3D CONTOUR...
        </div>
      ) : image ? (
        <img
          src={image}
          alt="Stress Contour"
          style={{ maxHeight:'100%', maxWidth:'100%', objectFit:'contain' }}
        />
      ) : (
        <svg viewBox="0 0 500 160" width="90%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="cylGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%"   stopColor="#0a0aff" stopOpacity="0.9"/>
              <stop offset="25%"  stopColor="#0088ff" stopOpacity="0.9"/>
              <stop offset="50%"  stopColor="#00ffaa" stopOpacity="0.9"/>
              <stop offset="75%"  stopColor="#ffdd00" stopOpacity="0.9"/>
              <stop offset="90%"  stopColor="#ff6600" stopOpacity="0.9"/>
              <stop offset="100%" stopColor="#ff0000" stopOpacity="0.9"/>
            </linearGradient>
          </defs>

          <ellipse cx="78"  cy="80" rx="12" ry="58" fill="#0808bb" opacity="0.85" stroke="#1515dd" strokeWidth="0.5"/>
          <rect x="78" y="22" width="320" height="116" fill="url(#cylGrad)" opacity="0.85"/>
          <ellipse cx="398" cy="80" rx="12" ry="58" fill="#cc1100" opacity="0.85"/>

          {[160,240,318].map(x => (
            <line key={x} x1={x} y1="22" x2={x} y2="138" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5"/>
          ))}
          <line x1="78"  y1="22"  x2="398" y2="22"  stroke="rgba(255,255,255,0.12)" strokeWidth="0.5"/>
          <line x1="78"  y1="138" x2="398" y2="138" stroke="rgba(255,255,255,0.12)" strokeWidth="0.5"/>

          <rect x="428" y="22" width="10" height="116" rx="1" fill="url(#cylGrad)" opacity="0.9"/>
          {['31.5','23.6','15.8','7.9','0.0'].map((v, i) => (
            <text key={v} x="442" y={26 + i * 29} fill={t.textMid} fontFamily="monospace" fontSize="7">{v}</text>
          ))}
          <text x="442" y="148" fill={t.textDim} fontFamily="monospace" fontSize="6">MPa</text>
          <text x="238" y="155" fill={t.accent} fontFamily="monospace" fontSize="7"
            textAnchor="middle" opacity="0.4">
            FUSELAGE LONGITUDINAL AXIS →
          </text>
          <circle cx="383" cy="38" r="3" fill="#ff0000"/>
          <line x1="383" y1="38" x2="415" y2="26" stroke="#ff4400" strokeWidth="0.8"/>
          <text x="417" y="24" fill={t.red} fontFamily="monospace" fontSize="7">σmax</text>
        </svg>
      )}

      {/* BOTTOM RIGHT STATS */}
      {results && (
        <div style={{
          position:   'absolute',
          bottom:     8,
          right:      20,
          fontSize:   7,
          color:      t.textDim,
          textAlign:  'right',
          lineHeight: 1.8,
        }}>
          <div>σ_max: {results.linear.hoop_stress.toFixed(2)} MPa</div>
          <div>u_max: {results.linear.displacement.toFixed(3)} mm</div>
        </div>
      )}

    </div>
  )
}