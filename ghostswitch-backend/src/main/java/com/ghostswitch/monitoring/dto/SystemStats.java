package com.ghostswitch.monitoring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * System stats DTO — used for both WebSocket messages and API responses.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SystemStats {
    private String deviceKey;
    private Double cpuUsage;
    private Double ramUsage;
    private Double ramTotal;
    private Integer batteryPercent;
    private Boolean batteryCharging;
    private Boolean networkUp;
    private Double diskUsage;
    private String ipAddress;
}
