package com.ghostswitch.device.repository;

import com.ghostswitch.device.model.Device;
import com.ghostswitch.device.model.DeviceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface DeviceRepository extends JpaRepository<Device, Long> {
    List<Device> findByUserId(Long userId);
    Optional<Device> findByDeviceKey(String deviceKey);
    boolean existsByDeviceKey(String deviceKey);
    List<Device> findByStatusAndLastSeenBefore(DeviceStatus status, LocalDateTime threshold);
}
