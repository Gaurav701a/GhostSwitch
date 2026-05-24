package com.ghostswitch.websocket.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

/**
 * WebSocket + STOMP configuration.
 *
 * Endpoint:     /ws — both browser and agent connect here
 * App prefix:   /app — messages FROM clients TO server (@MessageMapping)
 * Topic prefix: /topic — messages FROM server TO clients (broadcast)
 * Queue prefix: /queue — messages FROM server to a specific user (point-to-point)
 *
 * Auth: JWT validated via WsHandshakeInterceptor (?token= query param)
 */
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final WsHandshakeInterceptor wsHandshakeInterceptor;

    public WebSocketConfig(WsHandshakeInterceptor wsHandshakeInterceptor) {
        this.wsHandshakeInterceptor = wsHandshakeInterceptor;
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // Server → Client destinations (subscriptions)
        config.enableSimpleBroker("/topic", "/queue");
        // Client → Server destinations (message sends)
        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // WebSocket endpoint with SockJS fallback for browsers — JWT interceptor applied
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*")
                .addInterceptors(wsHandshakeInterceptor)
                .withSockJS();

        // Raw WebSocket endpoint for the desktop agent (no SockJS) — JWT interceptor applied
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*")
                .addInterceptors(wsHandshakeInterceptor);
    }
}
