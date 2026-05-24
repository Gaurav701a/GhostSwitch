package com.ghostswitch.device.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Device data transfer object for API responses.
 * deviceToken is only populated on initial pairing — the agent must store it securely.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DeviceDto {
    private Long id;
    private String deviceName;
    private String deviceKey;
    private String osType;
    private String status;
    private LocalDateTime lastSeen;
    private String ipAddress;
    private LocalDateTime pairedAt;

    /**
     * Long-lived JWT for WebSocket auth.
     * Only present in the pairing response — store it securely on the agent side.
     */
    private String deviceToken;
}
