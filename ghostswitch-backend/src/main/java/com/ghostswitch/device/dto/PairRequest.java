package com.ghostswitch.device.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class PairRequest {

    @NotBlank(message = "Device name is required")
    private String deviceName;

    /** OS type (Windows, macOS, Linux) — sent by the agent */
    private String osType;

    /** Pairing code entered by user (for agent-initiated pairing) */
    private String pairingCode;
}
