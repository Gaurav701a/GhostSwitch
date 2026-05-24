package com.ghostswitch.device.service;

import com.ghostswitch.auth.model.User;
import com.ghostswitch.auth.repository.UserRepository;
import com.ghostswitch.common.exception.ResourceNotFoundException;
import com.ghostswitch.device.dto.DeviceDto;
import com.ghostswitch.device.dto.PairRequest;
import com.ghostswitch.device.model.Device;
import com.ghostswitch.device.model.DeviceStatus;
import com.ghostswitch.device.repository.DeviceRepository;
import com.ghostswitch.security.JwtTokenProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

/**
 * Device management service — handles pairing, status, and heartbeat timeout.
 */
@Service
public class DeviceService {

    private static final Logger log = LoggerFactory.getLogger(DeviceService.class);

    /** In-memory pairing codes: code -> userId (valid for 5 minutes) */
    private final Map<String, PairingEntry> pairingCodes = new ConcurrentHashMap<>();

    private final DeviceRepository deviceRepository;
    private final UserRepository userRepository;
    private final JwtTokenProvider jwtTokenProvider;

    public DeviceService(DeviceRepository deviceRepository,
                         UserRepository userRepository,
                         JwtTokenProvider jwtTokenProvider) {
        this.deviceRepository = deviceRepository;
        this.userRepository = userRepository;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    /** Get all devices for a user */
    public List<DeviceDto> getUserDevices(String username) {
        User user = findUser(username);
        return deviceRepository.findByUserId(user.getId()).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    /** Generate a 6-digit pairing code for the user */
    public String generatePairingCode(String username) {
        User user = findUser(username);
        String code = String.format("%06d", (int) (Math.random() * 999999));
        pairingCodes.put(code, new PairingEntry(user.getId(), LocalDateTime.now().plusMinutes(5)));
        log.info("Generated pairing code {} for user {}", code, username);
        return code;
    }

    /** Pair a device using the pairing code */
    @Transactional
    public DeviceDto pairDevice(PairRequest request) {
        PairingEntry entry = pairingCodes.get(request.getPairingCode());
        if (entry == null || entry.expiresAt().isBefore(LocalDateTime.now())) {
            pairingCodes.remove(request.getPairingCode());
            throw new IllegalArgumentException("Invalid or expired pairing code");
        }

        User user = userRepository.findById(entry.userId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", entry.userId()));

        String deviceKey = UUID.randomUUID().toString().replace("-", "");

        Device device = Device.builder()
                .user(user)
                .deviceName(request.getDeviceName())
                .deviceKey(deviceKey)
                .osType(request.getOsType())
                .status(DeviceStatus.OFFLINE)
                .build();

        deviceRepository.save(device);
        pairingCodes.remove(request.getPairingCode());

        // Generate long-lived device JWT for WebSocket auth
        String deviceToken = jwtTokenProvider.generateDeviceToken(deviceKey);

        log.info("Device '{}' paired for user {} with key {}", request.getDeviceName(), user.getUsername(), deviceKey);
        return toDtoWithToken(device, deviceToken);
    }

    /** Direct pair (for authenticated users creating devices) */
    @Transactional
    public DeviceDto pairDeviceDirect(String username, PairRequest request) {
        User user = findUser(username);
        String deviceKey = UUID.randomUUID().toString().replace("-", "");

        Device device = Device.builder()
                .user(user)
                .deviceName(request.getDeviceName())
                .deviceKey(deviceKey)
                .osType(request.getOsType())
                .status(DeviceStatus.OFFLINE)
                .build();

        deviceRepository.save(device);
        log.info("Device '{}' directly paired for user {}", request.getDeviceName(), username);
        return toDto(device);
    }

    /** Delete/unpair a device */
    @Transactional
    public void unpairDevice(Long deviceId, String username) {
        User user = findUser(username);
        Device device = deviceRepository.findById(deviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Device", "id", deviceId));

        if (!device.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("You don't own this device");
        }

        deviceRepository.delete(device);
        log.info("Device {} unpaired by user {}", deviceId, username);
    }

    /** Update device status (called by agent heartbeat) */
    @Transactional
    public void updateDeviceStatus(String deviceKey, DeviceStatus status, String ipAddress) {
        Device device = deviceRepository.findByDeviceKey(deviceKey)
                .orElseThrow(() -> new ResourceNotFoundException("Device", "deviceKey", deviceKey));

        device.setStatus(status);
        device.setLastSeen(LocalDateTime.now());
        if (ipAddress != null) {
            device.setIpAddress(ipAddress);
        }
        deviceRepository.save(device);
    }

    /** Get device by key */
    public Device getDeviceByKey(String deviceKey) {
        return deviceRepository.findByDeviceKey(deviceKey)
                .orElseThrow(() -> new ResourceNotFoundException("Device", "deviceKey", deviceKey));
    }

    /** Get device by ID */
    public Device getDeviceById(Long id) {
        return deviceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Device", "id", id));
    }

    /**
     * Scheduled task — mark devices as OFFLINE if no heartbeat in 30 seconds.
     * Runs every 15 seconds.
     */
    @Scheduled(fixedRate = 15000)
    @Transactional
    public void checkStaleDevices() {
        LocalDateTime threshold = LocalDateTime.now().minusSeconds(30);
        List<Device> staleDevices = deviceRepository
                .findByStatusAndLastSeenBefore(DeviceStatus.ONLINE, threshold);

        for (Device device : staleDevices) {
            device.setStatus(DeviceStatus.OFFLINE);
            deviceRepository.save(device);
            log.info("Device {} marked OFFLINE (heartbeat timeout)", device.getDeviceKey());
        }
    }

    // ── Helpers ──

    private User findUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));
    }

    private DeviceDto toDto(Device device) {
        return DeviceDto.builder()
                .id(device.getId())
                .deviceName(device.getDeviceName())
                .deviceKey(device.getDeviceKey())
                .osType(device.getOsType())
                .status(device.getStatus().name())
                .lastSeen(device.getLastSeen())
                .ipAddress(device.getIpAddress())
                .pairedAt(device.getPairedAt())
                .build();
    }

    /** toDto variant that includes the deviceToken — only for initial pairing response */
    private DeviceDto toDtoWithToken(Device device, String deviceToken) {
        DeviceDto dto = toDto(device);
        dto.setDeviceToken(deviceToken);
        return dto;
    }

    /** Internal record for pairing code entries */
    private record PairingEntry(Long userId, LocalDateTime expiresAt) {}
}
