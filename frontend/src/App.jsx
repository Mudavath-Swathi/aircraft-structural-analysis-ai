import { useState } from 'react'
import InputPanel from './components/InputPanel'
import MetricCards from './components/MetricCards'
import FailureBanner from './components/FailureBanner'
import GraphPanel from './components/GraphPanel'
import MLPanel from './components/MLPanel'
import BucklingPanel from './components/BucklingPanel'
import StressContour from './components/StressContour'
import SystemLog from './components/SystemLog'
import { analyzeStructure, getVisualization } from './api'

export default function App() {
  const [results, setResults] = useState(null)
  const [vizImage, setVizImage] = useState(null)
  const [loading, setLoading] = useState(false)
  const [dark, setDark] = useState(true)
  const [logs, setLogs] = useState([
    { type: 'info', msg: 'System initialized v2.0', time: '00:00:00' },
    { type: 'success', msg: 'ML model loaded — 50k params', time: '00:00:00' },
    { type: 'info', msg: 'Awaiting input...', time: '00:00:00' },
  ])

  // THEME COLORS
  const t = dark ? {
    bg:        '#080e17',
    bgPanel:   '#0a1220',
    bgCard:    '#0a1520',
    border:    '#1a3a5a',
    borderBright: '#1a3a5a',
    text:      '#c9d8e8',
    textDim:   '#3a6a8a',
    textMid:   '#8b949e',
    accent:    '#4493f8',
    green:     '#3fb950',
    amber:     '#d29922',
    purple:    '#bc8cff',
    red:       '#f85149',
    innerBg:   '#050b14',
    gridLine:  '#0d2035',
  } : {
    bg:        '#f0f4f8',
    bgPanel:   '#ffffff',
    bgCard:    '#f8fafc',
    border:    '#cbd5e1',
    borderBright: '#94a3b8',
    text:      '#0f172a',
    textDim:   '#475569',
    textMid:   '#64748b',
    accent:    '#1d4ed8',
    green:     '#15803d',
    amber:     '#b45309',
    purple:    '#7c3aed',
    red:       '#dc2626',
    innerBg:   '#e2e8f0',
    gridLine:  '#cbd5e1',
  }

  const addLog = (type, msg) => {
    const time = new Date().toLocaleTimeString()
    setLogs(prev => [...prev.slice(-20), { type, msg, time }])
  }

  const handleCompute = async (inputs) => {
    setLoading(true)
    addLog('info', 'Computing analysis...')
    try {
      const [res, viz] = await Promise.all([
        analyzeStructure(inputs),
        getVisualization(inputs)
      ])
      setResults(res)
      setVizImage(viz.image)
      addLog('success', 'Linear solve: COMPLETE')
      addLog('success', 'Buckling solve: COMPLETE')
      addLog('success', `Failure mode: ${res.buckling.failure_mode}`)
      addLog('success', 'ML inference: complete')
      addLog('info', '3D contour generated')
    } catch (err) {
      addLog('error', 'API error — check backend')
    }
    setLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', background: t.bg, fontFamily: "'Courier New', monospace", transition: 'all 0.3s ease' }}>

      {/* HEADER */}
      <header style={{
        background: t.bgPanel,
        borderBottom: `1px solid ${t.border}`,
        padding: '10px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 34, height: 34,
            border: `1.5px solid ${t.accent}`,
            borderRadius: 4,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, color: t.accent, fontWeight: 'bold',
          }}>AF</div>
          <div>
            <div style={{ fontSize: 11, color: t.text, letterSpacing: '2.5px' }}>
              FUSELAGE STRUCTURAL ANALYSIS SYSTEM
            </div>
            <div style={{ fontSize: 9, color: t.textDim, letterSpacing: '1.5px', marginTop: 2 }}>
              DEPT. AEROSPACE ENGINEERING · IIT KHARAGPUR · BTP-II · REV 2.0
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 8, color: t.textDim, letterSpacing: 1 }}>MODE</div>
            <div style={{ fontSize: 9, color: t.accent, letterSpacing: 1 }}>LINEAR + BUCKLING + ML</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{
              width: 6, height: 6, borderRadius: '50%',
              background: loading ? t.amber : t.green,
            }}/>
            <div style={{ fontSize: 9, color: loading ? t.amber : t.green, letterSpacing: 1 }}>
              {loading ? 'COMPUTING...' : 'ONLINE'}
            </div>
          </div>

          {/* THEME TOGGLE */}
          <button
            onClick={() => setDark(!dark)}
            style={{
              padding: '5px 12px',
              background: dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
              border: `1px solid ${t.border}`,
              borderRadius: 4,
              color: t.text,
              fontSize: 11,
              cursor: 'pointer',
              letterSpacing: 1,
              transition: 'all 0.3s',
            }}>
            {dark ? '☀ LIGHT' : '🌙 DARK'}
          </button>

          <div style={{ fontSize: 9, color: t.textDim, letterSpacing: 1 }}>AFSA-2026</div>
        </div>
      </header>

      {/* MAIN GRID */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '210px 1fr 230px',
        minHeight: 'calc(100vh - 85px)',
        gap: 1,
        background: t.border,
      }}>
        <InputPanel onCompute={handleCompute} loading={loading} t={t} results={results} />

        <div style={{ background: t.bg, padding: 14, overflowY: 'auto' }}>
          <StressContour image={vizImage} results={results} loading={loading} t={t} />
          <MetricCards results={results} t={t} />
          {results && <FailureBanner buckling={results.buckling} t={t} />}
          <GraphPanel results={results} t={t} />
        </div>

        <div style={{ background: t.bg, borderLeft: `1px solid ${t.border}`, padding: 14, overflowY: 'auto' }}>
          <MLPanel results={results} t={t} />
          <BucklingPanel results={results} t={t} />
          <SystemLog logs={logs} t={t} />
        </div>
      </div>

      {/* STATUS BAR */}
      <div style={{
        background: t.bgPanel,
        borderTop: `1px solid ${t.border}`,
        padding: '5px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: 8,
        color: t.textDim,
        letterSpacing: 1,
      }}>
        <div style={{ display: 'flex', gap: 20 }}>
          <span>DATASET <span style={{ color: t.textMid }}>50,000 SAMPLES</span></span>
          <span>MODEL <span style={{ color: t.textMid }}>NEURAL NET · 3 LAYERS · R²=0.99</span></span>
          <span>THEORY <span style={{ color: t.textMid }}>BATDORF + RAMBERG-OSGOOD</span></span>
        </div>
        <span>STUDENT <span style={{ color: t.textMid }}>MUDAVATH SWATHI · 22AE10024 · IIT KGP</span></span>
      </div>
    </div>
  )
}