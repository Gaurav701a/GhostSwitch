import api from './axios'

export const login    = (username: string, password: string) =>
  api.post('/auth/login',    { username, password })

export const register = (username: string, email: string, password: string) =>
  api.post('/auth/register', { username, email, password })

export const getDevices = () => api.get('/devices')

export const generatePairingCode = () => api.post('/devices/pair/code')

export const deleteDevice = (id: number) => api.delete(`/devices/${id}`)

export const sendCommand = (deviceId: number, commandType: string, payload?: string) =>
  api.post('/commands/send', { deviceId, commandType, payload })

export const getCommandHistory = (deviceId: number, page = 0, size = 20) =>
  api.get(`/commands/history/${deviceId}?page=${page}&size=${size}`)

export const getLatestStats = (deviceId: number) =>
  api.get(`/monitoring/${deviceId}/stats`)

export const getHistoricalStats = (deviceId: number, hours = 2) =>
  api.get(`/monitoring/${deviceId}/history?hours=${hours}`)

export const getLogs = (page = 0, size = 30) =>
  api.get(`/logs?page=${page}&size=${size}`)
