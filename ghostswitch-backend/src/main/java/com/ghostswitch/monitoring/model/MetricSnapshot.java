package com.ghostswitch.monitoring.model;

import com.ghostswitch.device.model.Device;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Metric snapshot — stores a point-in-time system stats reading.
 */
@Entity
@Table(name = "metric_snapshots")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MetricSnapshot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "device_id", nullable = false)
    private Device device;

    private Double cpuUsage;
    private Double ramUsage;
    private Double ramTotal;
    private Integer batteryPercent;

    @Builder.Default
    private Boolean batteryCharging = false;

    @Builder.Default
    private Boolean networkUp = true;

    private Double diskUsage;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime recordedAt;
}
