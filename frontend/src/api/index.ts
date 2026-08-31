import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    const requestUrl = err.config?.url ?? ''
    const isLoginRequest = requestUrl.includes('/auth/login')
    const isOnLoginPage = window.location.pathname === '/login'

    if (err.response?.status === 401 && !isLoginRequest && !isOnLoginPage) {
      localStorage.removeItem('token')
      localStorage.removeItem('username')
      localStorage.removeItem('role')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const authLogin = (username: string, password: string) =>
  api.post('/auth/login', { username, password })

export const fetchSetupStatus = () => api.get('/auth/setup-status')

export const setupAdmin = (username: string, password: string) =>
  api.post('/auth/setup', { username, password })

export const authChangePassword = (currentPassword: string, newPassword: string) =>
  api.post('/auth/change-password', { currentPassword, newPassword })

export const authMe = () => api.get('/auth/me')

// Users
export const fetchUsers = () => api.get('/users')
export const createUser = (data: object) => api.post('/users', data)
export const updateUser = (id: number, data: object) => api.put(`/users/${id}`, data)
export const resetUserPassword = (id: number, newPassword: string) =>
  api.post(`/users/${id}/reset-password`, { newPassword })

// Proxies
export const fetchProxies = () => api.get('/proxies')
export const createProxy = (data: object) => api.post('/proxies', data)
export const updateProxy = (id: number, data: object) => api.put(`/proxies/${id}`, data)
export const deleteProxy = (id: number) => api.delete(`/proxies/${id}`)
export const assignProxyOwner = (id: number, userId: number | null) =>
  api.put(`/proxies/${id}/owner`, { userId })
export const enableProxy = (id: number, durationMinutes: number | null = null) =>
  api.put(`/proxies/${id}/enable`, { durationMinutes })
export const disableProxy = (id: number) => api.put(`/proxies/${id}/disable`)
export const syncFromFrpc = () => api.post('/proxies/sync')

// Config & Status
export const fetchConfig = () => api.get('/config')
export const saveConfig = (data: object) => api.put('/config', data)
export const fetchStatus = () => api.get('/config/status')
export const reloadFrpc = () => api.post('/config/reload')

// Wake-on-LAN
export const wakeOnLan = (data: object) => api.post('/wake-on-lan', data)
export const pingWakeHost = (data: object) => api.post('/wake-on-lan/ping', data)
export const fetchWakeMacAddresses = () => api.get('/wake-on-lan/mac-addresses')
export const createWakeMacAddress = (data: object) => api.post('/wake-on-lan/mac-addresses', data)
export const updateWakeMacAddress = (id: number, data: object) => api.put(`/wake-on-lan/mac-addresses/${id}`, data)
export const deleteWakeMacAddress = (id: number) => api.delete(`/wake-on-lan/mac-addresses/${id}`)
export const fetchWakeLogs = (page = 1, pageSize = 20) => api.get('/wake-on-lan/logs', { params: { page, pageSize } })
export const wakeFromLog = (id: number) => api.post(`/wake-on-lan/logs/${id}/wake`)
export const fetchWakeSchedules = () => api.get('/wake-on-lan/schedules')
export const createWakeSchedule = (data: object) => api.post('/wake-on-lan/schedules', data)
export const updateWakeSchedule = (id: number, data: object) => api.put(`/wake-on-lan/schedules/${id}`, data)
export const deleteWakeSchedule = (id: number) => api.delete(`/wake-on-lan/schedules/${id}`)
export const wakeFromSchedule = (id: number) => api.post(`/wake-on-lan/schedules/${id}/wake`)

// Audit logs
export const fetchAuditLogs = (page = 1, pageSize = 20) => api.get('/audit-logs', { params: { page, pageSize } })

// Backup & health
export const exportBackup = () => api.get('/backup')
export const restoreBackup = (data: object) => api.post('/backup/restore', data)
export const fetchHealth = () => api.get('/health')

// HTTPS reverse proxy
export const fetchHttpsProxies = () => api.get('/https-proxies')
export const createHttpsProxy = (data: FormData) =>
  api.post('/https-proxies', data, { headers: { 'Content-Type': 'multipart/form-data' } })
export const updateHttpsProxy = (id: number, data: FormData) =>
  api.put(`/https-proxies/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } })
export const deleteHttpsProxy = (id: number) => api.delete(`/https-proxies/${id}`)
export const assignHttpsProxyOwner = (id: number, userId: number | null) =>
  api.put(`/https-proxies/${id}/owner`, { userId })
export const enableHttpsProxy = (id: number) => api.put(`/https-proxies/${id}/enable`)
export const disableHttpsProxy = (id: number) => api.put(`/https-proxies/${id}/disable`)
