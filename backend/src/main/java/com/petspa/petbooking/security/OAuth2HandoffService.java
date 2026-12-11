package com.petspa.petbooking.security;

import com.petspa.petbooking.dto.response.AuthenticationResponse;
import com.petspa.petbooking.service.AuthenticationService;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OAuth2HandoffService {
    private final Map<String, Handoff> pending = new ConcurrentHashMap<>();
    private final SecureRandom random = new SecureRandom();
    private final AuthenticationService authentication;

    private record Handoff(AuthenticationResponse result, String email, String googleId,
                           String challenge, Instant expiresAt) {}

    public OAuth2HandoffService(AuthenticationService authentication) {
        this.authentication = authentication;
    }

    // A short-lived, single-use code avoids depending on third-party session cookies.
    public String issue(AuthenticationResponse result, String email, String googleId, String challenge) {
        if (challenge == null || !challenge.matches("[A-Za-z0-9_-]{43}")) {
            throw expired();
        }
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String code = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        pending.put(code, new Handoff(result, email, googleId, challenge, Instant.now().plusSeconds(300)));
        return code;
    }

    public AuthenticationResponse exchange(String code, String verifier) {
        Handoff handoff = consume(code, verifier);
        if (handoff.result().isRequireLink()) {
            throw expired();
        }
        return handoff.result();
    }

    public AuthenticationResponse link(String code, String verifier, String password) {
        Handoff handoff = validate(code, verifier);
        if (!handoff.result().isRequireLink()) {
            throw expired();
        }
        AuthenticationResponse result = authentication.linkGoogleAccount(handoff.email(), handoff.googleId(), password);
        pending.remove(code,handoff);
        return result;
    }

    private Handoff validate(String code, String verifier) {
        Handoff handoff = code == null ? null : pending.get(code);
        if (handoff == null || !handoff.expiresAt().isAfter(Instant.now())
                || verifier == null || !verifier.matches("[A-Za-z0-9_-]{43}")) {
            throw expired();
        }
        try {
            byte[] challenge = MessageDigest.getInstance("SHA-256")
                    .digest(verifier.getBytes(StandardCharsets.US_ASCII));
            if (!MessageDigest.isEqual(challenge, Base64.getUrlDecoder().decode(handoff.challenge()))) {
                throw expired();
            }
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException(exception);
        }
        return handoff;
    }
    private Handoff consume(String code, String verifier) {
        Handoff handoff = validate(code, verifier);

        if (handoff.result().isRequireLink()) {
            throw expired();
        }

        if (!pending.remove(code, handoff)) {
            throw expired();
        }

        return handoff;
    }

    private ResponseStatusException expired() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                "Phiên đăng nhập đã hết hạn hoặc đã được sử dụng. Vui lòng đăng nhập Google lại.");
    }

    @Scheduled(fixedDelay = 60_000)
    public void clearExpired() {
        pending.values().removeIf(handoff -> !handoff.expiresAt().isAfter(Instant.now()));
    }
}
