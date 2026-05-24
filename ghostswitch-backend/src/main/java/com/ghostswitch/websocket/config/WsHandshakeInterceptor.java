package com.ghostswitch.websocket.config;

import com.ghostswitch.security.JwtTokenProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.List;
import java.util.Map;

/**
 * WebSocket Handshake Interceptor — JWT authentication gate.
 *
 * Two client types connect:
 *
 * 1. BROWSER — connects with user ACCESS token:
 *    ws://host/ws?token={accessJwt}
 *    → session attribute: username = <username>
 *
 * 2. AGENT — connects with device DEVICE token:
 *    ws://host/ws?token={deviceJwt}
 *    → session attribute: deviceKey = <deviceKey>
 *
 * AgentPresenceListener reads 'deviceKey' to track ONLINE/OFFLINE.
 * Browser clients have no 'deviceKey' so presence events ignore them.
 */
@Component
public class WsHandshakeInterceptor implements HandshakeInterceptor {

    private static final Logger log = LoggerFactory.getLogger(WsHandshakeInterceptor.class);

    private final JwtTokenProvider jwtTokenProvider;

    public WsHandshakeInterceptor(JwtTokenProvider jwtTokenProvider) {
        this.jwtTokenProvider = jwtTokenProvider;
    }

    @Override
    public boolean beforeHandshake(ServerHttpRequest request,
                                   ServerHttpResponse response,
                                   WebSocketHandler wsHandler,
                                   Map<String, Object> attributes) {

        // Extract ?token= query param
        List<String> tokenParams = UriComponentsBuilder
                .fromUri(request.getURI())
                .build()
                .getQueryParams()
                .get("token");

        if (tokenParams == null || tokenParams.isEmpty()) {
            log.warn("WebSocket handshake rejected — no token from {}", request.getRemoteAddress());
            return false;
        }

        String token = tokenParams.get(0);

        if (!jwtTokenProvider.validateToken(token)) {
            log.warn("WebSocket handshake rejected — invalid token from {}", request.getRemoteAddress());
            return false;
        }

        String tokenType = jwtTokenProvider.getTokenType(token);
        String subject   = jwtTokenProvider.getUsernameFromToken(token);

        if ("DEVICE".equals(tokenType)) {
            // Agent connection — subject is the deviceKey
            attributes.put("deviceKey", subject);
            log.info("WS handshake accepted — AGENT deviceKey='{}' from {}", subject, request.getRemoteAddress());
        } else {
            // Browser connection — subject is the username
            attributes.put("username", subject);
            log.info("WS handshake accepted — BROWSER user='{}' from {}", subject, request.getRemoteAddress());
        }

        return true;
    }

    @Override
    public void afterHandshake(ServerHttpRequest request,
                               ServerHttpResponse response,
                               WebSocketHandler wsHandler,
                               Exception exception) {
        // No post-handshake action needed
    }
}
