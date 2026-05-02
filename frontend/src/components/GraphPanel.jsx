import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'

export default function GraphPanel({ results, t }) {

  const GraphCard = ({ title, children, color }) => (
    <div style={{
      position:     'relative',
      background:   t.bgCard,
      border:       `0.5px solid ${t.border}`,
      borderRadius: 3,
      padding:      12,
      height:       200,
      transition:   'all 0.3s ease',
    }}>
      <div style={{ position:'absolute', top:0, left:0, width:10, height:10,
        borderTop:`1px solid ${color}`, borderLeft:`1px solid ${color}` }}/>
      <div style={{ position:'absolute', bottom:0, right:0, width:10, height:10,
        borderBottom:`1px solid ${color}`, borderRight:`1px solid ${color}` }}/>
      <div style={{ fontSize:7, color:t.textDim, letterSpacing:1, marginBottom:8 }}>
        {title}
      </div>
      {children}
    </div>
  )

  const tooltipStyle = {
    backgroundColor: t.bgCard,
    border:          `0.5px solid ${t.border}`,
    fontSize:        9,
    color:           t.text,
  }

  const axisProps = {
    stroke: t.textDim,
    tick:   { fontSize:7, fill:t.textDim },
  }

  if (!results) return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginTop:8 }}>
      {[
        'STRESS vs PRESSURE — LINEAR vs NONLINEAR',
        'STRESS-STRAIN — RAMBERG-OSGOOD MODEL',
        'RADIAL DISPLACEMENT vs PRESSURE',
        'ML vs ANALYTICAL COMPARISON',
      ].map((title, i) => (
        <GraphCard key={i} title={title} color={t.accent}>
          <div style={{
            height:         140,
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            color:          t.border,
            fontSize:       9,
            letterSpacing:  1,
          }}>AWAITING INPUT</div>
        </GraphCard>
      ))}
    </div>
  )

  const { graphs, ml, linear } = results

  // Graph 1 — with buckle line
  const stressVsP = graphs.pressures.map((p, i) => ({
    pressure:  p,
    linear:    graphs.hoop_linear[i],
    nonlinear: graphs.hoop_nonlinear[i],
    buckle:    graphs.buckle_line?.[i] ?? null,
  }))

  // Graph 2 — stress strain
  const stressStrain = graphs.strains.map((e, i) => ({
    strain:    parseFloat(e.toFixed(4)),
    elastic:   parseFloat(graphs.stress_elastic[i]?.toFixed(1)),
    nonlinear: parseFloat(graphs.stress_nonlinear[i]?.toFixed(1)),
  })).filter((_, i) => i % 3 === 0)

  // Graph 3 — displacement vs pressure
  const dispVsP = graphs.pressures.map((p, i) => ({
    pressure:     p,
    displacement: graphs.disp_vs_p[i],
  }))

  // Graph 4 — ML vs Analytical
  const mlComparison = [
    { name:'σθ',    analytical: linear.hoop_stress,  ml: parseFloat(ml.hoop_stress.toFixed(2))  },
    { name:'σz',    analytical: linear.long_stress,  ml: parseFloat(ml.long_stress.toFixed(2))  },
    { name:'u(mm)', analytical: linear.displacement, ml: parseFloat(ml.displacement.toFixed(3)) },
    { name:'σvm',   analytical: linear.von_mises,    ml: parseFloat(ml.von_mises.toFixed(2))    },
  ]

  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginTop:8 }}>

      {/* Graph 1 — Stress vs Pressure with Buckle Line */}
      <GraphCard title="STRESS vs PRESSURE — LINEAR vs NONLINEAR" color={t.accent}>
        <ResponsiveContainer width="100%" height={145}>
          <LineChart data={stressVsP}>
            <CartesianGrid strokeDasharray="2 4" stroke={t.gridLine}/>
            <XAxis dataKey="pressure" {...axisProps}
              label={{ value:'kPa', position:'insideRight', fill:t.textDim, fontSize:7 }}/>
            <YAxis {...axisProps}
              label={{ value:'MPa', angle:-90, position:'insideLeft', fill:t.textDim, fontSize:7 }}/>
            <Tooltip contentStyle={tooltipStyle}/>
            <Legend wrapperStyle={{ fontSize:7, color:t.textDim }}/>
            <Line
              type="monotone" dataKey="linear"
              stroke={t.accent} strokeWidth={1.5}
              dot={false} name="Linear"/>
            <Line
              type="monotone" dataKey="nonlinear"
              stroke={t.amber} strokeWidth={1.5}
              dot={false} strokeDasharray="4 2" name="Nonlinear"/>
            <Line
              type="monotone" dataKey="buckle"
              stroke={t.red} strokeWidth={1.5}
              dot={false} strokeDasharray="3 2"
              name="Post-Buckle" connectNulls={false}/>
          </LineChart>
        </ResponsiveContainer>
      </GraphCard>

      {/* Graph 2 — Stress Strain Ramberg-Osgood */}
      <GraphCard title="STRESS-STRAIN — RAMBERG-OSGOOD MODEL" color={t.green}>
        <ResponsiveContainer width="100%" height={145}>
          <LineChart data={stressStrain}>
            <CartesianGrid strokeDasharray="2 4" stroke={t.gridLine}/>
            <XAxis dataKey="strain" {...axisProps}
              label={{ value:'ε', position:'insideRight', fill:t.textDim, fontSize:7 }}/>
            <YAxis {...axisProps}
              label={{ value:'MPa', angle:-90, position:'insideLeft', fill:t.textDim, fontSize:7 }}/>
            <Tooltip contentStyle={tooltipStyle}/>
            <Legend wrapperStyle={{ fontSize:7, color:t.textDim }}/>
            <Line
              type="monotone" dataKey="elastic"
              stroke={t.accent} strokeWidth={1.5}
              dot={false} name="Elastic"/>
            <Line
              type="monotone" dataKey="nonlinear"
              stroke={t.green} strokeWidth={1.5}
              dot={false} name="Nonlinear (R-O)"/>
          </LineChart>
        </ResponsiveContainer>
      </GraphCard>

      {/* Graph 3 — Displacement vs Pressure */}
      <GraphCard title="RADIAL DISPLACEMENT vs PRESSURE" color={t.purple}>
        <ResponsiveContainer width="100%" height={145}>
          <LineChart data={dispVsP}>
            <CartesianGrid strokeDasharray="2 4" stroke={t.gridLine}/>
            <XAxis dataKey="pressure" {...axisProps}
              label={{ value:'kPa', position:'insideRight', fill:t.textDim, fontSize:7 }}/>
            <YAxis {...axisProps}
              label={{ value:'mm', angle:-90, position:'insideLeft', fill:t.textDim, fontSize:7 }}/>
            <Tooltip contentStyle={tooltipStyle}/>
            <Legend wrapperStyle={{ fontSize:7, color:t.textDim }}/>
            <Line
              type="monotone" dataKey="displacement"
              stroke={t.purple} strokeWidth={1.5}
              dot={false} name="Displacement (mm)"/>
          </LineChart>
        </ResponsiveContainer>
      </GraphCard>

      {/* Graph 4 — ML vs Analytical */}
      <GraphCard title="ML vs ANALYTICAL COMPARISON" color={t.green}>
        <ResponsiveContainer width="100%" height={145}>
          <LineChart data={mlComparison}>
            <CartesianGrid strokeDasharray="2 4" stroke={t.gridLine}/>
            <XAxis dataKey="name" {...axisProps}/>
            <YAxis {...axisProps}/>
            <Tooltip contentStyle={tooltipStyle}/>
            <Legend wrapperStyle={{ fontSize:7, color:t.textDim }}/>
            <Line
              type="monotone" dataKey="analytical"
              stroke={t.accent} strokeWidth={1.5}
              dot={{ r:3 }} name="Analytical"/>
            <Line
              type="monotone" dataKey="ml"
              stroke={t.green} strokeWidth={1.5}
              dot={{ r:3 }} strokeDasharray="4 2"
              name="ML Predict"/>
          </LineChart>
        </ResponsiveContainer>
      </GraphCard>

    </div>
  )
}