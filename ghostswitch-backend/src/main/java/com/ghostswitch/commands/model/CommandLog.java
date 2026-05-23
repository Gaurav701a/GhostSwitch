package com.ghostswitch.commands.model;

import com.ghostswitch.auth.model.User;
import com.ghostswitch.device.model.Device;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Command log entity — tracks every command sent to a device.
 */
@Entity
@Table(name = "command_logs")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CommandLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "device_id", nullable = false)
    private Device device;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 50)
    private String commandType;

    @Column(columnDefinition = "TEXT")
    private String commandPayload;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private CommandStatus status = CommandStatus.PENDING;

    @Column(columnDefinition = "TEXT")
    private String response;

    private LocalDateTime executedAt;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    public enum CommandStatus {
        PENDING, SENT, EXECUTED, FAILED
    }
}
