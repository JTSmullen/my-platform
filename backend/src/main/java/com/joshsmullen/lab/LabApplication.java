package com.joshsmullen.lab;

import com.autolimit.identity.ClientIpResolver;
import com.autolimit.identity.TrustedProxyClientIpResolver;
import com.google.common.net.InetAddresses;
import jakarta.servlet.http.HttpServletRequest;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class LabApplication {
    private static final String VERIFIED_CLIENT = LabApplication.class.getName() + ".verifiedClient";

    @Bean
    ClientIpResolver labClientIpResolver() {
        var local = new TrustedProxyClientIpResolver(List.of(), 128, 1);
        return request -> request.getAttribute(VERIFIED_CLIENT) instanceof String client
                ? client : local.resolve(request);
    }
    public static void main(String[] args) {
        SpringApplication.run(LabApplication.class, args);
    }

    @Bean
    FilterRegistrationBean<jakarta.servlet.Filter> labIngress(
            @Value("${lab.origin-guard}") String guard,
            @Value("${server.address}") String bind,
            @Value("${autoauth.cookie-secure}") boolean secureCookies) {
        if (!"127.0.0.1".equals(bind) && (guard.isEmpty() || !secureCookies)) {
            throw new IllegalArgumentException("Non-loopback deployment requires an origin guard and Secure cookies");
        }
        if (!guard.isEmpty() && guard.length() < 32) {
            throw new IllegalArgumentException("LAB_ORIGIN_GUARD must have at least 32 characters");
        }
        byte[] expected = guard.getBytes(StandardCharsets.UTF_8);
        var registration = new FilterRegistrationBean<jakarta.servlet.Filter>();
        registration.setOrder(-200);
        registration.setFilter((request, response, chain) -> {
            var incoming = (HttpServletRequest) request;
            var outgoing = (jakarta.servlet.http.HttpServletResponse) response;
            outgoing.setHeader("Cache-Control", "no-store");
            if (expected.length == 0) {
                // Local development port only. Ignore all proxy-supplied identity.
                chain.doFilter(request, response);
                return;
            }
            String secret = incoming.getHeader("X-Portfolio-Origin");
            String client = incoming.getHeader("X-Portfolio-Client");
            if (secret == null || !MessageDigest.isEqual(expected, secret.getBytes(StandardCharsets.UTF_8))
                    || client == null || !client.matches("[0-9a-fA-F:.]{3,45}")) {
                outgoing.setStatus(404);
                return;
            }
            // Pass only the authenticated, canonicalized edge identity to AutoLimit.
            try {
                incoming.setAttribute(VERIFIED_CLIENT, InetAddresses.toAddrString(InetAddresses.forString(client)));
            } catch (IllegalArgumentException invalidAddress) {
                outgoing.setStatus(400);
                return;
            }
            chain.doFilter(incoming, outgoing);
        });
        return registration;
    }
}
