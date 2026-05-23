package com.ghostswitch.commands.model;

/**
 * Supported command types for remote execution.
 */
public enum CommandType {
    SHUTDOWN,
    RESTART,
    SLEEP,
    LOCK_SCREEN,
    OPEN_APP,
    VOLUME_UP,
    VOLUME_DOWN,
    VOLUME_MUTE,
    BRIGHTNESS_UP,
    BRIGHTNESS_DOWN,
    CUSTOM
}
