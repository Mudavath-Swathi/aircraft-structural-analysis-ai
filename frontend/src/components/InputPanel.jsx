import { useState } from 'react'

const MATERIALS = {
  Aluminum: { E: 71.7,  nu: 0.33, sigma_y: 503 },
  Titanium: { E: 114.0, nu: 0.34, sigma_y: 880 },
  Steel:    { E: 200.0, nu: 0.30, sigma_y: 550 },
  CFRP:     { E: 135.0, nu: 0.30, sigma_y: 600 },
}

export default function InputPanel({ onCompute, loading, t, results }) {
  const [material, setMaterial]   = useState('Aluminum')
  const [radius, setRadius]       = useState(2000)
  const [thickness, setThickness] = useState(3.5)
  const [deltaP, setDeltaP]       = useState(55.2)
  const props = MATERIALS[material]

  const corner = (pos) => {
    const styles = {
      tl: { top:0, left:0,  borderTop:    `1.5px solid ${t.accent}`, borderLeft:  `1.5px solid ${t.accent}` },
      tr: { top:0, right:0, borderTop:    `1.5px solid ${t.accent}`, borderRight: `1.5px solid ${t.accent}` },
      bl: { bottom:0, left:0,  borderBottom: `1.5px solid ${t.accent}`, borderLeft:  `1.5px solid ${t.accent}` },
      br: { bottom:0, right:0, borderBottom: `1.5px solid ${t.accent}`, borderRight: `1.5px solid ${t.accent}` },
    }
    return <div style={{ position:'absolute', width:10, height:10, ...styles[pos] }} />
  }

  const handleCompute = () => {
    // DEBUG — check values being sent
    console.log('=== SENDING TO BACKEND ===')
    console.log('material:', material)
    console.log('radius:', radius)
    console.log('thickness:', thickness)
    console.log('deltaP:', deltaP)
    console.log('E:', props.E)
    console.log('nu:', props.nu)
    console.log('sigma_y:', props.sigma_y)
    console.log('=========================')

    onCompute({
      material,
      radius,
      thickness,
      delta_P: deltaP,
      E:       props.E,
      nu:      props.nu,
      sigma_y: props.sigma_y,
    })
  }

  // Safety factor gauge — fixed needle calculation
  const sfVal = results?.linear?.SF_yield ?? null
  const maxSF = 30
  const sfClamped = sfVal ? Math.min(sfVal, maxSF) : 0
  const dashOffset = sfVal ? Math.max(0, 141 - (sfClamped / maxSF) * 141) : 141
  const needleAngle = sfVal ? (sfClamped / maxSF) * Math.PI : 0.02
  const needleX = 60 + 38 * Math.cos(Math.PI - needleAngle)
  const needleY = 60 - 38 * Math.sin(needleAngle)

  // Gauge color based on SF value
  const gaugeColor = !sfVal ? t.textDim
    : sfVal >= 3.0 ? t.green
    : sfVal >= 1.5 ? t.amber
    : t.red

  return (
    <div style={{
      background:   t.bg,
      borderRight:  `1px solid ${t.border}`,
      padding:      14,
      overflowY:    'auto',
      transition:   'all 0.3s ease',
    }}>

      {/* TITLE */}
      <div style={{ position:'relative', marginBottom:16, padding:'4px 0' }}>
        {corner('tl')}{corner('tr')}{corner('bl')}{corner('br')}
        <div style={{ fontSize:8, color:t.accent, letterSpacing:2, textAlign:'center' }}>
          MISSION PARAMETERS
        </div>
      </div>

      {/* MATERIAL */}
      <div style={{ fontSize:8, color:t.textDim, letterSpacing:'1.5px', marginBottom:7, marginTop:4 }}>
        MATERIAL SELECT
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:4, marginBottom:14 }}>
        {Object.keys(MATERIALS).map(m => (
          <button key={m} onClick={() => setMaterial(m)} style={{
            padding:      '6px 4px',
            background:   material === m ? `${t.accent}22` : 'transparent',
            border:       material === m ? `1px solid ${t.accent}` : `0.5px solid ${t.border}`,
            borderRadius: 2,
            fontSize:     8,
            color:        material === m ? t.accent : t.textDim,
            cursor:       'pointer',
            letterSpacing:1,
            transition:   'all 0.2s',
          }}>{m}</button>
        ))}
      </div>

      {/* MATERIAL PROPS */}
      <div style={{
        background:   t.bgCard,
        border:       `0.5px solid ${t.border}`,
        borderRadius: 3,
        padding:      8,
        marginBottom: 14,
        fontSize:     8,
      }}>
        {[
          ["E (Young's)", `${props.E} GPa`],
          ['σy (Yield)',  `${props.sigma_y} MPa`],
          ['ν (Poisson)', `${props.nu}`],
        ].map(([label, value], i, arr) => (
          <div key={label} style={{
            display:       'flex',
            justifyContent:'space-between',
            padding:       '3px 0',
            borderBottom:  i < arr.length - 1 ? `0.5px solid ${t.gridLine}` : 'none',
          }}>
            <span style={{ color: t.textDim }}>{label}</span>
            <span style={{ color: t.text }}>{value}</span>
          </div>
        ))}
      </div>

      {/* GEOMETRY */}
      <div style={{ fontSize:8, color:t.textDim, letterSpacing:'1.5px', marginBottom:7, marginTop:4 }}>
        GEOMETRY INPUT
      </div>

      {[
        { label:'RADIUS',    unit:'mm',  value:radius,    min:1500, max:3500, step:1,   fn:setRadius },
        { label:'THICKNESS', unit:'mm',  value:thickness, min:1,    max:10,   step:0.5, fn:setThickness },
        { label:'CABIN ΔP',  unit:'kPa', value:deltaP,    min:10,   max:200,  step:0.1, fn:setDeltaP },
      ].map(({ label, unit, value, min, max, step, fn }) => (
        <div key={label} style={{ marginBottom:12 }}>
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:8, marginBottom:4 }}>
            <span style={{ color: t.textDim }}>{label}</span>
            <span style={{ color: t.accent }}>{value} {unit}</span>
          </div>
          <input
            type="range" min={min} max={max} step={step} value={value}
            onChange={e => fn(Number(e.target.value))}
            style={{ width:'100%', accentColor:t.accent, height:3 }}
          />
        </div>
      ))}

      {/* ANALYSIS MODE */}
      <div style={{ fontSize:8, color:t.textDim, letterSpacing:'1.5px', marginBottom:7, marginTop:4 }}>
        ANALYSIS MODE
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:3, marginBottom:16 }}>
        {[
          { label:'LINEAR',   color: t.accent  },
          { label:'BUCKLING', color: t.amber   },
          { label:'NONLIN',   color: t.purple  },
          { label:'ML',       color: t.green   },
        ].map(({ label, color }) => (
          <div key={label} style={{
            padding:      5,
            background:   `${color}18`,
            border:       `1px solid ${color}`,
            borderRadius: 2,
            fontSize:     7,
            color,
            textAlign:    'center',
            letterSpacing:1,
          }}>{label}</div>
        ))}
      </div>

      {/* COMPUTE BUTTON */}
      <div style={{ position:'relative' }}>
        {corner('tl')}{corner('tr')}{corner('bl')}{corner('br')}
        <button
          onClick={handleCompute}
          disabled={loading}
          style={{
            width:        '100%',
            padding:      '11px',
            background:   loading ? `${t.accent}08` : `${t.accent}18`,
            border:       `1px solid ${t.accent}`,
            borderRadius: 3,
            fontSize:     10,
            color:        t.accent,
            cursor:       loading ? 'not-allowed' : 'pointer',
            letterSpacing:3,
            transition:   'all 0.2s',
          }}>
          {loading ? '⏳ COMPUTING...' : '▶ COMPUTE'}
        </button>
      </div>

      {/* SAFETY GAUGE — dynamic */}
      <div style={{ marginTop:16, textAlign:'center' }}>
        <svg viewBox="0 0 120 70" width="100%">
          <defs>
            <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%"   stopColor={t.red}   />
              <stop offset="50%"  stopColor={t.amber}  />
              <stop offset="100%" stopColor={t.green}  />
            </linearGradient>
          </defs>

          {/* Track */}
          <path d="M15 60 A45 45 0 0 1 105 60"
            fill="none" stroke={t.gridLine}
            strokeWidth="6" strokeLinecap="round"/>

          {/* Filled arc */}
          <path d="M15 60 A45 45 0 0 1 105 60"
            fill="none" stroke="url(#gaugeGrad)"
            strokeWidth="6" strokeLinecap="round"
            strokeDasharray="141"
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 0.8s ease' }}
          />

          {/* Needle */}
          <line
            x1="60" y1="60"
            x2={needleX} y2={needleY}
            stroke={gaugeColor}
            strokeWidth="2" strokeLinecap="round"
            style={{ transition: 'all 0.8s ease' }}
          />
          <circle cx="60" cy="60" r="3" fill={gaugeColor}/>

          {/* SF Value */}
          <text x="60" y="48"
            fill={gaugeColor}
            fontFamily="monospace" fontSize="14"
            fontWeight="bold" textAnchor="middle">
            {sfVal ? sfVal.toFixed(1) : '--'}
          </text>

          {/* Label */}
          <text x="60" y="68" fill={t.textDim}
            fontFamily="monospace" fontSize="7" textAnchor="middle">
            YIELD SAFETY FACTOR
          </text>

          {/* Scale markers */}
          <text x="12" y="68" fill={t.red}
            fontFamily="monospace" fontSize="6">1.0</text>
          <text x="96" y="68" fill={t.green}
            fontFamily="monospace" fontSize="6">20+</text>
        </svg>
      </div>

    </div>
  )
}