package com.mymatch.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.gateway.filter.ratelimit.KeyResolver;
import org.springframework.context.annotation.Bean;
import reactor.core.publisher.Mono;

import java.net.InetSocketAddress;

@SpringBootApplication
public class ApiGatewayApplication {

    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }

    @Bean
    public KeyResolver ipKeyResolver() {
        return exchange -> {
            String realIp = exchange.getRequest().getHeaders().getFirst("X-Real-IP");
            if (realIp != null && !realIp.isBlank()) {
                return Mono.just(realIp);
            }
            InetSocketAddress remote = exchange.getRequest().getRemoteAddress();
            if (remote == null) {
                return Mono.just("unknown");
            }
            String host = remote.getAddress() != null
                    ? remote.getAddress().getHostAddress()
                    : remote.getHostString();
            return Mono.just(host != null ? host : "unknown");
        };
    }
}
