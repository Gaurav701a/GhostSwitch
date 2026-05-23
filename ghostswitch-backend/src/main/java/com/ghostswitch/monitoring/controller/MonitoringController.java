package com.ghostswitch.monitoring.controller;

import com.ghostswitch.common.dto.ApiResponse;
import com.ghostswitch.monitoring.dto.SystemStats;
import com.ghostswitch.monitoring.service.MonitoringService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Monitoring REST controller for system stats.
 */
@RestController
@RequestMapping("/api/v1/monitoring")
public class MonitoringController {

    private final MonitoringService monitoringService;

    public MonitoringController(MonitoringService monitoringService) {
        this.monitoringService = monitoringService;
    }

    /** Get latest system stats for a device */
    @GetMapping("/{deviceId}/stats")
    public ResponseEntity<ApiResponse<SystemStats>> getLatestStats(@PathVariable Long deviceId) {
        return monitoringService.getLatestStats(deviceId)
                .map(stats -> ResponseEntity.ok(ApiResponse.ok(stats)))
                .orElse(ResponseEntity.ok(ApiResponse.ok("No stats available", null)));
    }

    /** Get historical stats for charting */
    @GetMapping("/{deviceId}/history")
    public ResponseEntity<ApiResponse<List<SystemStats>>> getHistory(
            @PathVariable Long deviceId,
            @RequestParam(defaultValue = "24") int hours) {
        List<SystemStats> history = monitoringService.getHistoricalStats(deviceId, hours);
        return ResponseEntity.ok(ApiResponse.ok(history));
    }
}
