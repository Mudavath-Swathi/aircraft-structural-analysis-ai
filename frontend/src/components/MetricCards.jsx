const Card = ({ label, value, unit, tag, color, t }) => (
  <div style={{
    position: 'relative',
    background: t.bgCard,
    border: `0.5px solid ${t.border}`,
    borderTop: `2px solid ${color}`,
    borderRadius: 3,
    padding: '10px 8px',
    transition: 'all 0.3s ease',
  }}>
    <div style={{ position:'absolute', top:0, left:0, width:6, height:6,
      borderTop:`1px solid ${color}`, borderLeft:`1px solid ${color}` }}/>
    <div style={{ position:'absolute', top:0, right:0, width:6, height:6,
      borderTop:`1px solid ${color}`, borderRight:`1px solid ${color}` }}/>
    <div style={{ fontSize:7, color:t.textDim, letterSpacing:1, marginBottom:5 }}>
      {label}
    </div>
    <div style={{ fontSize:22, color, fontWeight:500, lineHeight:1 }}>
      {value ?? '--'}
    </div>
    <div style={{ fontSize:7, color:t.textDim, marginTop:2 }}>
      {unit} · {tag}
    </div>
  </div>
)

export default function MetricCards({ results, t }) {
  const l = results?.linear

  const cards = [
    {
      label: 'HOOP STRESS σθ',
      value: l ? l.hoop_stress.toFixed(2) : null,
      unit: 'MPa', tag: 'LINEAR',
      color: t.accent,
    },
    {
      label: 'LONG. STRESS σz',
      value: l ? l.long_stress.toFixed(2) : null,
      unit: 'MPa', tag: 'LINEAR',
      color: t.amber,
    },
    {
      label: 'RADIAL DISPL. u',
      value: l ? l.displacement.toFixed(3) : null,
      unit: 'mm', tag: 'ELASTIC',
      color: t.green,
    },
    {
      label: 'VON MISES σvm',
      value: l ? l.von_mises.toFixed(2) : null,
      unit: 'MPa',
      tag: l ? (l.von_mises < (results?.inputs?.sigma_y || 503) ? 'SAFE' : 'WARN') : 'SAFE',
      color: t.purple,
    },
    {
      label: 'PLASTIC COLLAPSE P',
      value: l ? l.plastic_collapse_P.toFixed(1) : null,
      unit: 'kPa', tag: 'NONLINEAR',
      color: t.red,
    },
    {
      label: 'BUCKLE MARGIN',
      value: results ? results.buckling.buckle_margin.toFixed(1) : null,
      unit: 'kPa', tag: 'BATDORF',
      color: '#ff9500',
    },
    {
      label: 'EPS NONLINEAR ε',
      value: results ? results.nonlinear.eps_nonlinear.toFixed(5) : null,
      unit: 'dim.less', tag: 'R-O MODEL',
      color: '#00d4ff',
    },
    {
      label: 'ML HOOP STRESS',
      value: results ? results.ml.hoop_stress.toFixed(2) : null,
      unit: 'MPa', tag: 'NEURAL NET',
      color: t.green,
    },
  ]

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: 6,
      marginBottom: 12,
      marginTop: 12,
    }}>
      {cards.map((c, i) => (
        <Card key={i} {...c} t={t} />
      ))}
    </div>
  )
}