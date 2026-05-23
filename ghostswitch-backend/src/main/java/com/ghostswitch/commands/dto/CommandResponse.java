package com.ghostswitch.commands.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CommandResponse {
    private Long id;
    private Long deviceId;
    private String commandType;
    private String payload;
    private String status;
    private String response;
    private LocalDateTime executedAt;
    private LocalDateTime createdAt;
}
