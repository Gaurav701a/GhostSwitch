package com.ghostswitch.commands.controller;

import com.ghostswitch.commands.dto.CommandRequest;
import com.ghostswitch.commands.dto.CommandResponse;
import com.ghostswitch.commands.service.CommandService;
import com.ghostswitch.common.dto.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

/**
 * Command REST controller.
 */
@RestController
@RequestMapping("/api/v1/commands")
public class CommandController {

    private final CommandService commandService;

    public CommandController(CommandService commandService) {
        this.commandService = commandService;
    }

    /** Send a command to a device */
    @PostMapping("/send")
    public ResponseEntity<ApiResponse<CommandResponse>> sendCommand(
            @AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody CommandRequest request) {
        CommandResponse response = commandService.sendCommand(user.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.ok("Command sent", response));
    }

    /** Get command history for a device */
    @GetMapping("/history/{deviceId}")
    public ResponseEntity<ApiResponse<Page<CommandResponse>>> getHistory(
            @PathVariable Long deviceId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<CommandResponse> history = commandService.getCommandHistory(deviceId, page, size);
        return ResponseEntity.ok(ApiResponse.ok(history));
    }
}
