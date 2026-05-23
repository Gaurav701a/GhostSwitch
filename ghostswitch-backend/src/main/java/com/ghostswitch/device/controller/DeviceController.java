package com.ghostswitch.device.controller;

import com.ghostswitch.common.dto.ApiResponse;
import com.ghostswitch.device.dto.DeviceDto;
import com.ghostswitch.device.dto.PairRequest;
import com.ghostswitch.device.service.DeviceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Device management REST controller.
 */
@RestController
@RequestMapping("/api/v1/devices")
public class DeviceController {

    private final DeviceService deviceService;

    public DeviceController(DeviceService deviceService) {
        this.deviceService = deviceService;
    }

    /** List all devices for the authenticated user */
    @GetMapping
    public ResponseEntity<ApiResponse<List<DeviceDto>>> getUserDevices(
            @AuthenticationPrincipal UserDetails user) {
        List<DeviceDto> devices = deviceService.getUserDevices(user.getUsername());
        return ResponseEntity.ok(ApiResponse.ok(devices));
    }

    /** Generate a 6-digit pairing code */
    @PostMapping("/pair/code")
    public ResponseEntity<ApiResponse<Map<String, String>>> generatePairingCode(
            @AuthenticationPrincipal UserDetails user) {
        String code = deviceService.generatePairingCode(user.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("Pairing code generated",
                Map.of("code", code)));
    }

    /** Pair a device directly (authenticated user) */
    @PostMapping("/pair")
    public ResponseEntity<ApiResponse<DeviceDto>> pairDevice(
            @AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody PairRequest request) {
        DeviceDto device = deviceService.pairDeviceDirect(user.getUsername(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Device paired successfully", device));
    }

    /** Unpair/delete a device */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> unpairDevice(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails user) {
        deviceService.unpairDevice(id, user.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("Device unpaired", null));
    }

    /** Get single device status */
    @GetMapping("/{id}/status")
    public ResponseEntity<ApiResponse<DeviceDto>> getDeviceStatus(@PathVariable Long id) {
        var device = deviceService.getDeviceById(id);
        return ResponseEntity.ok(ApiResponse.ok(DeviceDto.builder()
                .id(device.getId())
                .deviceName(device.getDeviceName())
                .status(device.getStatus().name())
                .lastSeen(device.getLastSeen())
                .build()));
    }
}
