package com.ghostswitch.device.controller;

import com.ghostswitch.common.dto.ApiResponse;
import com.ghostswitch.device.dto.DeviceDto;
import com.ghostswitch.device.dto.PairRequest;
import com.ghostswitch.device.service.DeviceService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Agent Pairing Controller — public REST endpoint used by the Desktop Agent.
 *
 * This endpoint is intentionally unauthenticated (no JWT required) because
 * the agent uses the 6-digit pairing code for identity verification instead.
 * After successful pairing, the agent receives a deviceKey for all future
 * WebSocket connections.
 *
 * Flow:
 *   1. User clicks "Generate Pairing Code" in the browser → backend creates 6-digit code
 *   2. User enters code into the agent CLI
 *   3. Agent calls POST /api/v1/agent/pair with the code + machine info
 *   4. Backend validates code, creates Device record, returns deviceKey
 *   5. Agent stores deviceKey and connects to WebSocket: ws://host/ws?token={userJwt}
 *
 * Note: The agent authenticates its WS connection using the user's JWT token, not the deviceKey.
 * The deviceKey is a stable identifier stored in the WS session by the agent for routing.
 */
@RestController
@RequestMapping("/api/v1/agent")
public class AgentPairingController {

    private static final Logger log = LoggerFactory.getLogger(AgentPairingController.class);

    private final DeviceService deviceService;

    public AgentPairingController(DeviceService deviceService) {
        this.deviceService = deviceService;
    }

    /**
     * Agent calls this to complete the pairing handshake.
     *
     * Request body:
     * {
     *   "pairingCode": "123456",
     *   "deviceName":  "My Laptop",
     *   "osType":      "Windows"
     * }
     *
     * Response:
     * {
     *   "success": true,
     *   "message": "Device paired successfully",
     *   "data": {
     *     "id": 1,
     *     "deviceName": "My Laptop",
     *     "deviceKey": "abc123...",
     *     "osType": "Windows",
     *     "status": "OFFLINE",
     *     ...
     *   }
     * }
     */
    @PostMapping("/pair")
    public ResponseEntity<ApiResponse<DeviceDto>> pairDevice(@Valid @RequestBody PairRequest request) {
        log.info("Agent pairing request received for device '{}' (OS: {})", request.getDeviceName(), request.getOsType());

        DeviceDto device = deviceService.pairDevice(request);

        return ResponseEntity.ok(ApiResponse.ok(
                "Device paired successfully. Store your deviceKey securely.",
                device
        ));
    }

    /**
     * Health check for the agent — verifies backend is reachable before connecting.
     * Returns server timestamp so the agent can detect clock skew.
     */
    @GetMapping("/ping")
    public ResponseEntity<ApiResponse<Map<String, Object>>> ping() {
        return ResponseEntity.ok(ApiResponse.ok(
                "GhostSwitch backend is online",
                Map.of(
                        "status", "UP",
                        "timestamp", java.time.LocalDateTime.now().toString()
                )
        ));
    }
}
