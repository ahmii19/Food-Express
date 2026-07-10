import axios from 'axios'

const API = axios.create({ baseURL: '/api', withCredentials: true })

API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token')
  if (token) req.headers.Authorization = `Bearer ${token}`
  return req
})

const authEndpoints = ['/auth/login', '/auth/register', '/auth/refresh-token']

API.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry && !authEndpoints.some((e) => original.url?.includes(e))) {
      original._retry = true
      try {
        const refreshToken = JSON.parse(localStorage.getItem('refreshToken'))
        const { data } = await axios.post('/api/auth/refresh-token', { refreshToken })
        localStorage.setItem('token', data.accessToken)
        original.headers.Authorization = `Bearer ${data.accessToken}`
        return API(original)
      } catch {
        localStorage.removeItem('token')
        localStorage.removeItem('refreshToken')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default API