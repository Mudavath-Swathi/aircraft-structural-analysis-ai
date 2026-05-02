import axios from 'axios'

const BASE = 'http://127.0.0.1:8000'

export const analyzeStructure = async (inputs) => {
  const res = await axios.post(`${BASE}/api/analyze`, inputs)
  return res.data
}

export const getVisualization = async (inputs) => {
  const res = await axios.post(`${BASE}/api/visualize`, inputs)
  return res.data
}