import axios from 'axios'

const BASE = 'https://aircraft-structural-analysis-ai.onrender.com'

export const analyzeStructure = async (inputs) => {
  const res = await axios.post(`${BASE}/api/analyze`, inputs)
  return res.data
}

export const getVisualization = async (inputs) => {
  const res = await axios.post(`${BASE}/api/visualize`, inputs)
  return res.data
}