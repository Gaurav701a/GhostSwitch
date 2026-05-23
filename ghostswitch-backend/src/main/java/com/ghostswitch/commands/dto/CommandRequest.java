package com.ghostswitch.commands.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CommandRequest {

    @NotNull(message = "Device ID is required")
    private Long deviceId;

    @NotBlank(message = "Command type is required")
    private String commandType;

    /** Optional payload (e.g., app name for OPEN_APP, custom command string) */
    private String payload;
}
