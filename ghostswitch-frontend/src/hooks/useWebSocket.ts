import { useEffect, useRef, useCallback } from 'react'
import { Client } from '@stomp/stompjs'
import type { IMessage } from '@stomp/stompjs'
import { useAuthStore } from '../store/authStore'
import { useDeviceStore } from '../store/deviceStore'
import SockJS from 'sockjs-client'

/**
 * WebSocket hook — connects to the GhostSwitch backend via STOMP/SockJS
 * and subscribes to device status and command result topics.
 *
 * Call this once at the top-level authenticated layout.
 */
export function useWebSocket(deviceIds: number[]) {
  const clientRef   = useRef<Client | null>(null)
  const accessToken = useAuthStore((s) => s.accessToken)
  const updateLiveStats      = useDeviceStore((s) => s.updateLiveStats)
  const updateDeviceStatus   = useDeviceStore((s) => s.updateDeviceStatus)

  const subscribe = useCallback((client: Client) => {
    deviceIds.forEach((id) => {
      // Live stats / presence updates
      client.subscribe(`/topic/device.${id}.status`, (msg: IMessage) => {
        try {
          const data = JSON.parse(msg.body)
          // Could be a full stats payload or just a status change
          if (data.cpuUsage !== undefined) {
            updateLiveStats(id, data)
            updateDeviceStatus(id, 'ONLINE')
          } else if (data.status) {
            updateDeviceStatus(id, data.status as 'ONLINE' | 'OFFLINE')
          }
        } catch { /* ignore malformed */ }
      })
    })
  }, [deviceIds, updateLiveStats, updateDeviceStatus])

  useEffect(() => {
    if (!accessToken || deviceIds.length === 0) return

    const client = new Client({
      webSocketFactory: () =>
        new SockJS(`/ws?token=${accessToken}`),
      reconnectDelay: 5000,
      onConnect: () => {
        console.log('[ws] Connected')
        subscribe(client)
      },
      onDisconnect: () => console.log('[ws] Disconnected'),
      onStompError: (f) => console.error('[ws] STOMP error', f.headers?.message),
      debug: () => {},
    })

    client.activate()
    clientRef.current = client

    return () => { client.deactivate() }
  }, [accessToken, deviceIds.join(','), subscribe])

  return clientRef
}
