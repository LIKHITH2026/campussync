import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Attach the saved JWT to requests that require authentication.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('campussync_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export function getApiError(error) {
  return error?.response?.data?.message || error?.response?.data?.error || error?.message || 'Something went wrong. Please try again.'
}

export default api
