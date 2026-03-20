import axios from 'axios'

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000',
  headers: {
    'Content-Type': 'application/json'
  }
})

// ── Train API ──────────────────────────────────────────────────
export const getTrains = () => API.get('/trains')
export const getTrain = (id) => API.get(`/trains/${id}`)
export const createTrain = (data) => API.post('/trains', data)
export const updateTrain = (id, data) => API.put(`/trains/${id}`, data)
export const deleteTrain = (id) => API.delete(`/trains/${id}`)

// ── Conflict API ───────────────────────────────────────────────
export const getConflicts = () => API.get('/conflicts')
export const resolveConflict = (id) => API.put(`/conflicts/${id}/resolve`)

// ── Export API ─────────────────────────────────────────────────
export const exportExcel = () => API.get('/export/trains/excel', { responseType: 'blob' })

// ── Auth API ───────────────────────────────────────────────────
export const login = (data) => API.post('/auth/login', data)
export const register = (data) => API.post('/auth/register', data)

export default API
