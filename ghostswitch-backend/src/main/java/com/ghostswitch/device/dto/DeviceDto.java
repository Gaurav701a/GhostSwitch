package com.ghostswitch.device.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Device data transfer object for API responses.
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
}
