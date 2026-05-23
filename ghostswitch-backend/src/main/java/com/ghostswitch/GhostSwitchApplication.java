package com.ghostswitch;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * GhostSwitch — Remote Laptop Controller
 * Main Spring Boot application entry point.
 */
@SpringBootApplication
@EnableScheduling
public class GhostSwitchApplication {

    public static void main(String[] args) {
        SpringApplication.run(GhostSwitchApplication.class, args);
    }
}
