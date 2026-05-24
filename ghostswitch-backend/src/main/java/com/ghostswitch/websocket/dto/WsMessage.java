package com.ghostswitch.websocket.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Generic WebSocket message envelope.
 *
 * Used for all messages exchanged between server, browser, and agent.
 *
 * type       — message category (e.g. "HEARTBEAT", "COMMAND", "COMMAND_RESULT", "STATUS")
 * deviceKey  — identifies the agent/device this message belongs to
 * payload    — flexible key-value data (stats, command params, result output, etc.)
 * timestamp  — when the message was created
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WsMessage {

    /** Message type identifier */
    private String type;

    /** Device key of the originating/target agent */
    private String deviceKey;

    /** Flexible payload — content varies by type */
    private Map<String, Object> payload;

    /** Message creation timestamp */
    @Builder.Default
    private LocalDateTime timestamp = LocalDateTime.now();
}