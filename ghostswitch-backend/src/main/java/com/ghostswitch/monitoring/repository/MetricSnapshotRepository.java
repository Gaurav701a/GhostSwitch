package com.ghostswitch.monitoring.repository;

import com.ghostswitch.monitoring.model.MetricSnapshot;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface MetricSnapshotRepository extends JpaRepository<MetricSnapshot, Long> {

    /** Get latest snapshot for a device */
    Optional<MetricSnapshot> findTopByDeviceIdOrderByRecordedAtDesc(Long deviceId);

    /** Get historical snapshots for charting */
    List<MetricSnapshot> findByDeviceIdAndRecordedAtAfterOrderByRecordedAtAsc(
            Long deviceId, LocalDateTime after);

    /** Get recent snapshots (paginated) */
    List<MetricSnapshot> findByDeviceIdOrderByRecordedAtDesc(Long deviceId, Pageable pageable);
}
