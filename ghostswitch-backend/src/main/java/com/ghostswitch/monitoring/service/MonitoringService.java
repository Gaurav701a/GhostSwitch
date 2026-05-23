package com.ghostswitch.monitoring.service;

import com.ghostswitch.device.model.Device;
import com.ghostswitch.device.model.DeviceStatus;
import com.ghostswitch.device.service.DeviceService;
import com.ghostswitch.monitoring.dto.SystemStats;
import com.ghostswitch.monitoring.model.MetricSnapshot;
import com.ghostswitch.monitoring.repository.MetricSnapshotRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Monitoring service — processes incoming system stats and
 * broadcasts to browser clients.
 */
@Service
public class MonitoringService {

    private static final Logger log = LoggerFactory.getLogger(MonitoringService.class);

    private final MetricSnapshotRepository metricRepository;
    private final DeviceService deviceService;
    private final SimpMessagingTemplate messagingTemplate;

    public MonitoringService(MetricSnapshotRepository metricRepository,
                             DeviceService deviceService,
                             SimpMessagingTemplate messagingTemplate) {
        this.metricRepository = metricRepository;
        this.deviceService = deviceService;
        this.messagingTemplate = messagingTemplate;
    }

    /**
     * Process incoming heartbeat/stats from agent.
     * 1. Update device status to ONLINE
     * 2. Save metric snapshot
     * 3. Broadcast to browser via WebSocket
     */
    @Transactional
    public void processHeartbeat(SystemStats stats) {
        Device device = deviceService.getDeviceByKey(stats.getDeviceKey());

        // Update device online status
        deviceService.updateDeviceStatus(stats.getDeviceKey(), DeviceStatus.ONLINE, stats.getIpAddress());

        // Save metric snapshot
        MetricSnapshot snapshot = MetricSnapshot.builder()
                .device(device)
                .cpuUsage(stats.getCpuUsage())
                .ramUsage(stats.getRamUsage())
                .ramTotal(stats.getRamTotal())
                .batteryPercent(stats.getBatteryPercent())
                .batteryCharging(stats.getBatteryCharging())
                .networkUp(stats.getNetworkUp())
                .diskUsage(stats.getDiskUsage())
                .build();
        metricRepository.save(snapshot);

        // Broadcast to browser clients watching this device
        messagingTemplate.convertAndSend(
                "/topic/device." + device.getId() + ".status",
                stats);

        log.debug("Heartbeat processed for device {}", device.getDeviceName());
    }

    /** Get latest stats for a device */
    public Optional<SystemStats> getLatestStats(Long deviceId) {
        return metricRepository.findTopByDeviceIdOrderByRecordedAtDesc(deviceId)
                .map(this::toStats);
    }

    /** Get historical stats for charts (last N hours) */
    public List<SystemStats> getHistoricalStats(Long deviceId, int hours) {
        LocalDateTime since = LocalDateTime.now().minusHours(hours);
        return metricRepository
                .findByDeviceIdAndRecordedAtAfterOrderByRecordedAtAsc(deviceId, since)
                .stream()
                .map(this::toStats)
                .toList();
    }

    // ── Helpers ──

    private SystemStats toStats(MetricSnapshot snapshot) {
        return SystemStats.builder()
                .cpuUsage(snapshot.getCpuUsage())
                .ramUsage(snapshot.getRamUsage())
                .ramTotal(snapshot.getRamTotal())
                .batteryPercent(snapshot.getBatteryPercent())
                .batteryCharging(snapshot.getBatteryCharging())
                .networkUp(snapshot.getNetworkUp())
                .diskUsage(snapshot.getDiskUsage())
                .build();
    }
}
