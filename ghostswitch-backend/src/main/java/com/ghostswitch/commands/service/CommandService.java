package com.ghostswitch.commands.service;

import com.ghostswitch.auth.model.User;
import com.ghostswitch.auth.repository.UserRepository;
import com.ghostswitch.commands.dto.CommandRequest;
import com.ghostswitch.commands.dto.CommandResponse;
import com.ghostswitch.commands.model.CommandLog;
import com.ghostswitch.commands.repository.CommandLogRepository;
import com.ghostswitch.common.exception.ResourceNotFoundException;
import com.ghostswitch.device.model.Device;
import com.ghostswitch.device.model.DeviceStatus;
import com.ghostswitch.device.service.DeviceService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Command service — sends commands to devices via WebSocket
 * and logs all command activity.
 */
@Service
public class CommandService {

    private static final Logger log = LoggerFactory.getLogger(CommandService.class);

    private final CommandLogRepository commandLogRepository;
    private final DeviceService deviceService;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public CommandService(CommandLogRepository commandLogRepository,
                          DeviceService deviceService,
                          UserRepository userRepository,
                          SimpMessagingTemplate messagingTemplate) {
        this.commandLogRepository = commandLogRepository;
        this.deviceService = deviceService;
        this.userRepository = userRepository;
        this.messagingTemplate = messagingTemplate;
    }

    /**
     * Send a command to a device.
     * 1. Log the command as PENDING
     * 2. Send via WebSocket to the agent
     * 3. Update status to SENT
     */
    @Transactional
    public CommandResponse sendCommand(String username, CommandRequest request) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));

        Device device = deviceService.getDeviceById(request.getDeviceId());

        // Verify ownership
        if (!device.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("You don't own this device");
        }

        // Check device is online
        if (device.getStatus() != DeviceStatus.ONLINE) {
            throw new IllegalArgumentException("Device is offline. Cannot send command.");
        }

        // Create command log
        CommandLog cmdLog = CommandLog.builder()
                .device(device)
                .user(user)
                .commandType(request.getCommandType())
                .commandPayload(request.getPayload())
                .status(CommandLog.CommandStatus.PENDING)
                .build();
        commandLogRepository.save(cmdLog);

        // Send command to agent via WebSocket
        Map<String, Object> wsPayload = Map.of(
                "commandId", cmdLog.getId(),
                "type", request.getCommandType(),
                "payload", request.getPayload() != null ? request.getPayload() : ""
        );

        messagingTemplate.convertAndSend(
                "/topic/agent." + device.getDeviceKey() + ".command",
                wsPayload);

        // Update status to SENT
        cmdLog.setStatus(CommandLog.CommandStatus.SENT);
        commandLogRepository.save(cmdLog);

        log.info("Command {} sent to device {} by user {}",
                request.getCommandType(), device.getDeviceName(), username);

        return toResponse(cmdLog);
    }

    /**
     * Handle command result from agent.
     */
    @Transactional
    public void handleCommandResult(Long commandId, String status, String response) {
        CommandLog cmdLog = commandLogRepository.findById(commandId)
                .orElseThrow(() -> new ResourceNotFoundException("CommandLog", "id", commandId));

        cmdLog.setStatus("EXECUTED".equals(status)
                ? CommandLog.CommandStatus.EXECUTED
                : CommandLog.CommandStatus.FAILED);
        cmdLog.setResponse(response);
        cmdLog.setExecutedAt(LocalDateTime.now());
        commandLogRepository.save(cmdLog);

        // Notify browser of result
        messagingTemplate.convertAndSend(
                "/topic/device." + cmdLog.getDevice().getId() + ".command.result",
                Map.of(
                        "commandId", commandId,
                        "status", cmdLog.getStatus().name(),
                        "response", response != null ? response : "",
                        "executedAt", cmdLog.getExecutedAt().toString()
                ));

        log.info("Command {} result: {}", commandId, status);
    }

    /** Get command history for a device */
    public Page<CommandResponse> getCommandHistory(Long deviceId, int page, int size) {
        return commandLogRepository
                .findByDeviceIdOrderByCreatedAtDesc(deviceId, PageRequest.of(page, size))
                .map(this::toResponse);
    }

    // ── Helpers ──

    private CommandResponse toResponse(CommandLog log) {
        return CommandResponse.builder()
                .id(log.getId())
                .deviceId(log.getDevice().getId())
                .commandType(log.getCommandType())
                .payload(log.getCommandPayload())
                .status(log.getStatus().name())
                .response(log.getResponse())
                .executedAt(log.getExecutedAt())
                .createdAt(log.getCreatedAt())
                .build();
    }
}
