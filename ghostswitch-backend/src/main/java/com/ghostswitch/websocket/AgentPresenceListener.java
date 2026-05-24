package com.ghostswitch.websocket;

import com.ghostswitch.device.model.Device;
import com.ghostswitch.device.model.DeviceStatus;
import com.ghostswitch.device.repository.DeviceRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

/**
 * WebSocket presence listener — tracks agent ONLINE / OFFLINE state.
 *
 * When an agent connects:  → marks device ONLINE, broadcasts status change to browser.
 * When an agent disconnects: → marks device OFFLINE, broadcasts status change to browser.
 *
 * Presence is determined by the 'deviceKey' stored in the WS session attributes
 * (set by WsHandshakeInterceptor if the connecting client is an agent).
 *
 * Browser clients also connect via WS but do NOT store a deviceKey, so
 * disconnect events for browser sessions are safely ignored.
 */
@Component
public class AgentPresenceListener {

    private static final Logger log = LoggerFactory.getLogger(AgentPresenceListener.class);

    private final DeviceRepository deviceRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public AgentPresenceListener(DeviceRepository deviceRepository,
                                 SimpMessagingTemplate messagingTemplate) {
        this.deviceRepository = deviceRepository;
        this.messagingTemplate = messagingTemplate;
    }

    /**
     * Fired when any WebSocket client successfully connects.
     * If the session carries a 'deviceKey' attribute (agent connections),
     * marks the device as ONLINE.
     */
    @EventListener
    @Transactional
    public void handleSessionConnected(SessionConnectedEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        Map<String, Object> sessionAttributes = accessor.getSessionAttributes();

        if (sessionAttributes == null) return;

        String deviceKey = (String) sessionAttributes.get("deviceKey");
        if (deviceKey == null || deviceKey.isBlank()) return;  // Browser client — skip

        Optional<Device> deviceOpt = deviceRepository.findByDeviceKey(deviceKey);
        if (deviceOpt.isEmpty()) {
            log.warn("CONNECTED event: device key '{}' not found in DB", deviceKey);
            return;
        }

        Device device = deviceOpt.get();
        device.setStatus(DeviceStatus.ONLINE);
        device.setLastSeen(LocalDateTime.now());
        deviceRepository.save(device);

        log.info("Device '{}' (key: {}) is now ONLINE", device.getDeviceName(), deviceKey);

        // Notify browser clients watching this device
        broadcastDeviceStatus(device, "ONLINE");
    }

    /**
     * Fired when any WebSocket client disconnects.
     * If the session carried a 'deviceKey', marks the device as OFFLINE.
     */
    @EventListener
    @Transactional
    public void handleSessionDisconnect(SessionDisconnectEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        Map<String, Object> sessionAttributes = accessor.getSessionAttributes();

        if (sessionAttributes == null) return;

        String deviceKey = (String) sessionAttributes.get("deviceKey");
        if (deviceKey == null || deviceKey.isBlank()) return;  // Browser client — skip

        Optional<Device> deviceOpt = deviceRepository.findByDeviceKey(deviceKey);
        if (deviceOpt.isEmpty()) {
            log.warn("DISCONNECT event: device key '{}' not found in DB", deviceKey);
            return;
        }

        Device device = deviceOpt.get();
        device.setStatus(DeviceStatus.OFFLINE);
        device.setLastSeen(LocalDateTime.now());
        deviceRepository.save(device);

        log.info("Device '{}' (key: {}) is now OFFLINE", device.getDeviceName(), deviceKey);

        // Notify browser clients watching this device
        broadcastDeviceStatus(device, "OFFLINE");
    }

    // ── Helpers ──

    private void broadcastDeviceStatus(Device device, String status) {
        messagingTemplate.convertAndSend(
                "/topic/device." + device.getId() + ".status",
                Map.of(
                        "deviceId", device.getId(),
                        "deviceName", device.getDeviceName(),
                        "status", status,
                        "timestamp", LocalDateTime.now().toString()
                )
        );
    }
}
