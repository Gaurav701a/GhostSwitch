-- ============================================
-- GhostSwitch Database Schema
-- ============================================

CREATE DATABASE IF NOT EXISTS ghostswitch;
USE ghostswitch;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    username    VARCHAR(50) UNIQUE NOT NULL,
    email       VARCHAR(100) UNIQUE NOT NULL,
    password    VARCHAR(255) NOT NULL,
    role        ENUM('USER','ADMIN') DEFAULT 'USER',
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email),
    INDEX idx_users_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Devices table
CREATE TABLE IF NOT EXISTS devices (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT NOT NULL,
    device_name     VARCHAR(100) NOT NULL,
    device_key      VARCHAR(64) UNIQUE NOT NULL,
    os_type         VARCHAR(20),
    status          ENUM('ONLINE','OFFLINE') DEFAULT 'OFFLINE',
    last_seen       TIMESTAMP NULL,
    ip_address      VARCHAR(45),
    paired_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_devices_user (user_id),
    INDEX idx_devices_key (device_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Command logs
CREATE TABLE IF NOT EXISTS command_logs (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    device_id       BIGINT NOT NULL,
    user_id         BIGINT NOT NULL,
    command_type    VARCHAR(50) NOT NULL,
    command_payload TEXT,
    status          ENUM('PENDING','SENT','EXECUTED','FAILED') DEFAULT 'PENDING',
    response        TEXT,
    executed_at     TIMESTAMP NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_cmd_device (device_id),
    INDEX idx_cmd_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Metric snapshots (time-series)
CREATE TABLE IF NOT EXISTS metric_snapshots (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    device_id        BIGINT NOT NULL,
    cpu_usage        DOUBLE,
    ram_usage        DOUBLE,
    ram_total        DOUBLE,
    battery_percent  INT,
    battery_charging BOOLEAN DEFAULT FALSE,
    network_up       BOOLEAN DEFAULT TRUE,
    disk_usage       DOUBLE,
    recorded_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
    INDEX idx_metric_device_time (device_id, recorded_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Activity logs (audit)
CREATE TABLE IF NOT EXISTS activity_logs (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT NOT NULL,
    device_id       BIGINT NULL,
    action          VARCHAR(100) NOT NULL,
    details         TEXT,
    ip_address      VARCHAR(45),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_activity_user (user_id),
    INDEX idx_activity_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
