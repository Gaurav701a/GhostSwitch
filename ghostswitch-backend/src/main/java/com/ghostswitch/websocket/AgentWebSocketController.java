package com.ghostswitch.websocket;

import com.ghostswitch.commands.service.CommandService;
import com.ghostswitch.monitoring.dto.SystemStats;
import com.ghostswitch.monitoring.service.MonitoringService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;

/**
 * WebSocket message controller — handles inbound STOMP messages from the Desktop Agent.
 *
 * Agent → Server routes:
 *   /app/agent.heartbeat       — periodic system stats (CPU, RAM, Battery, Disk, Network)
 *   /app/agent.command.result  — result of an executed command
 *
 * The server then forwards the data to the browser via:
 *   /topic/device.{id}.status          (from MonitoringService)
 *   /topic/device.{id}.command.result  (from CommandService)
 */
@Controller
public class AgentWebSocketController {

    private static final Logger log = LoggerFactory.getLogger(AgentWebSocketController.class);

    private final MonitoringService monitoringService;
    private final CommandService commandService;

    public AgentWebSocketController(MonitoringService monitoringService,
                                    CommandService commandService) {
        this.monitoringService = monitoringService;
        this.commandService = commandService;
    }

    /**
     * Receives periodic heartbeat + system stats from the agent.
     *
     * Agent sends to: /app/agent.heartbeat
     * Payload: { deviceKey, cpuUsage, ramUsage, ramTotal, batteryPercent,
     *             batteryCharging, networkUp, diskUsage, ipAddress }
     *
     * MonitoringService will:
     *   1. Mark device ONLINE
     *   2. Save metric snapshot to DB
     *   3. Broadcast to /topic/device.{id}.status
     */
    @MessageMapping("/agent.heartbeat")
    public void handleHeartbeat(@Payload SystemStats stats) {
        log.debug("Heartbeat received from device: {}", stats.getDeviceKey());
        try {
            monitoringService.processHeartbeat(stats);
        } catch (Exception e) {
            log.error("Failed to process heartbeat for device {}: {}", stats.getDeviceKey(), e.getMessage());
        }
    }

    /**
     * Receives the result of a command executed on the agent.
     *
     * Agent sends to: /app/agent.command.result
     * Payload: { commandId (Long), status ("EXECUTED"|"FAILED"), response (String) }
     *
     * CommandService will:
     *   1. Update command log in DB
     *   2. Broadcast result to /topic/device.{id}.command.result
     */
    @MessageMapping("/agent.command.result")
    public void handleCommandResult(@Payload CommandResultPayload result) {
        log.info("Command result received — commandId: {}, status: {}", result.commandId(), result.status());
        try {
            commandService.handleCommandResult(result.commandId(), result.status(), result.response());
        } catch (Exception e) {
            log.error("Failed to process command result for commandId {}: {}", result.commandId(), e.getMessage());
        }
    }

    /**
     * Internal record for command result payload from the agent.
     *
     * commandId — the ID of the CommandLog entry to update
     * status    — "EXECUTED" or "FAILED"
     * response  — command output (stdout/stderr or error message)
     */
    public record CommandResultPayload(Long commandId, String status, String response) {}
}
