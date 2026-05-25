import { create } from 'zustand'

export interface Device {
  id: number
  deviceName: string
  deviceKey: string
  osType: string
  status: 'ONLINE' | 'OFFLINE'
  lastSeen: string | null
  ipAddress: string | null
  pairedAt: string
}

export interface SystemStats {
  deviceKey: string
  cpuUsage: number | null
  ramUsage: number | null
  ramTotal: number | null
  batteryPercent: number | null
  batteryCharging: boolean
  networkUp: boolean
  diskUsage: number | null
  ipAddress: string | null
}

interface DeviceState {
  devices: Device[]
  liveStats: Record<number, SystemStats>
  setDevices: (devices: Device[]) => void
  updateDeviceStatus: (deviceId: number, status: 'ONLINE' | 'OFFLINE') => void
  updateLiveStats: (deviceId: number, stats: SystemStats) => void
}

export const useDeviceStore = create<DeviceState>((set) => ({
  devices: [],
  liveStats: {},
  setDevices: (devices) => set({ devices }),
  updateDeviceStatus: (deviceId, status) =>
    set((s) => ({
      devices: s.devices.map((d) => (d.id === deviceId ? { ...d, status } : d)),
    })),
  updateLiveStats: (deviceId, stats) =>
    set((s) => ({ liveStats: { ...s.liveStats, [deviceId]: stats } })),
}))
