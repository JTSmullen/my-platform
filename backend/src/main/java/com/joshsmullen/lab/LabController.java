package com.joshsmullen.lab;

import com.autoauth.annotation.PublicEndpoint;
import com.autoauth.exception.JwtValidationException;
import com.autoauth.jwt.JwtCookies;
import com.autoauth.jwt.JwtGenerator;
import com.autoauth.jwt.JwtValidator;
import com.autoauth.model.AutoAuthUser;
import com.autoauth.util.AuthContext;
import com.autolimit.annotation.RateLimit;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class LabController {
    private static final AutoAuthUser DEMO = new AutoAuthUser("portfolio-visitor", List.of("DEMO"), Map.of());
    private final JwtGenerator generator;
    private final JwtValidator validator;
    private final JwtCookies cookies;

    public LabController(JwtGenerator generator, JwtValidator validator, JwtCookies cookies) {
        this.generator = generator;
        this.validator = validator;
        this.cookies = cookies;
    }

    @PublicEndpoint
    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok");
    }

    @PublicEndpoint
    @RateLimit(fallbackRequests = 2, window = 8, unit = TimeUnit.SECONDS)
    @PostMapping("/limit")
    public Map<String, String> limit() {
        return Map.of("message", "Request admitted by AutoLimit");
    }

    @PublicEndpoint
    @RateLimit(fallbackRequests = 12)
    @PostMapping("/auth/sign-in")
    public Map<String, String> signIn(HttpServletResponse response) {
        return issuePair(response);
    }

    @GetMapping("/auth/protected")
    public Map<String, String> protectedApi() {
        return Map.of("message", "AutoAuth verified access for " + AuthContext.getCurrentUserId().orElseThrow());
    }

    @PublicEndpoint
    @RateLimit(fallbackRequests = 12)
    @PostMapping("/auth/refresh")
    public ResponseEntity<Map<String, String>> refresh(HttpServletRequest request, HttpServletResponse response) {
        String refresh = null;
        if (request.getCookies() != null) {
            for (Cookie cookie : request.getCookies()) {
                if ("PORTFOLIO_LAB_REFRESH".equals(cookie.getName())) {
                    if (refresh != null) return ResponseEntity.status(401).build();
                    refresh = cookie.getValue();
                }
            }
        }
        if (refresh == null) return ResponseEntity.status(401).build();
        try {
            if (!DEMO.userId().equals(validator.validateRefreshToken(refresh).userId())) {
                return ResponseEntity.status(401).build();
            }
        } catch (JwtValidationException rejected) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(issuePair(response));
    }

    @PublicEndpoint
    @PostMapping("/auth/sign-out")
    public ResponseEntity<Void> signOut(HttpServletResponse response) {
        cookies.clear(response);
        return ResponseEntity.noContent().build();
    }

    private Map<String, String> issuePair(HttpServletResponse response) {
        cookies.write(response, generator.generateTokenPair(DEMO));
        return Map.of("message", "AutoAuth wrote HttpOnly access and refresh cookies");
    }
}
