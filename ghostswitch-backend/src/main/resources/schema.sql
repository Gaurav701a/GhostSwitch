-- ============================================
-- GhostSwitch Database Schema (PostgreSQL / Supabase)
-- ============================================
-- NOTE: With spring.jpa.hibernate.ddl-auto=update, Hibernate auto-creates
-- tables from JPA entities. This file serves as a reference and can be
-- run manually in the Supabase SQL Editor if needed.

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username    VARCHAR(50) UNIQUE NOT NULL,
    email       VARCHAR(100) UNIQUE NOT NULL,
    password    VARCHAR(255) NOT NULL,
    role        VARCHAR(10) DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email    ON users (email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users (username);

-- Devices table
CREATE TABLE IF NOT EXISTS devices (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_name     VARCHAR(100) NOT NULL,
    device_key      VARCHAR(64) UNIQUE NOT NULL,
    os_type         VARCHAR(20),
    status          VARCHAR(10) DEFAULT 'OFFLINE' CHECK (status IN ('ONLINE', 'OFFLINE')),
    last_seen       TIMESTAMP,
    ip_address      VARCHAR(45),
    paired_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_devices_user ON devices (user_id);
CREATE INDEX IF NOT EXISTS idx_devices_key  ON devices (device_key);

-- Command logs
CREATE TABLE IF NOT EXISTS command_logs (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    device_id       BIGINT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
    user_id         BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    command_type    VARCHAR(50) NOT NULL,
    command_payload TEXT,
    status          VARCHAR(10) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SENT', 'EXECUTED', 'FAILED')),
    response        TEXT,
    executed_at     TIMESTAMP,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_cmd_device  ON command_logs (device_id);
CREATE INDEX IF NOT EXISTS idx_cmd_created ON command_logs (created_at);

-- Metric snapshots (time-series)
CREATE TABLE IF NOT EXISTS metric_snapshots (
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    device_id        BIGINT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
    cpu_usage        DOUBLE PRECISION,
    ram_usage        DOUBLE PRECISION,
    ram_total        DOUBLE PRECISION,
    battery_percent  INT,
    battery_charging BOOLEAN DEFAULT FALSE,
    network_up       BOOLEAN DEFAULT TRUE,
    disk_usage       DOUBLE PRECISION,
    recorded_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_metric_device_time ON metric_snapshots (device_id, recorded_at);

-- Activity logs (audit)
CREATE TABLE IF NOT EXISTS activity_logs (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_id       BIGINT,
    action          VARCHAR(100) NOT NULL,
    details         TEXT,
    ip_address      VARCHAR(45),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_activity_user    ON activity_logs (user_id);
CREATE INDEX IF NOT EXISTS idx_activity_created ON activity_logs (created_at);
