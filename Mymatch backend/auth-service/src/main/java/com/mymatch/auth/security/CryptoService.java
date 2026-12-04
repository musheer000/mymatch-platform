package com.mymatch.auth.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.argon2.Argon2PasswordEncoder;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/**
 * Cryptographic primitives following Security_Audit_and_Hardening_Guide.pdf (Rules 04, 17):
 * - Argon2id (19 MiB, 2 iterations, 1 parallelism) + server-side pepper
 * - CSPRNG (SecureRandom) for 6-digit OTPs & 256-bit refresh tokens
 * - HMAC-SHA256 + constant-time comparison for OTPs & refresh tokens
 */
@Service
public class CryptoService {

    private static final String HMAC_ALGO = "HmacSHA256";
    private final SecureRandom secureRandom = new SecureRandom();
    private final Argon2PasswordEncoder argon2Encoder;
    private final byte[] pepperBytes;
    private final String dummyArgon2Hash;
    private final Semaphore argon2Bulkhead = new Semaphore(16);

    public CryptoService(
            @Value("${mymatch.auth.pepper}") String pepper,
            @Value("${mymatch.auth.argon2.memory-kb:19456}") int memoryKb,
            @Value("${mymatch.auth.argon2.iterations:2}") int iterations,
            @Value("${mymatch.auth.argon2.parallelism:1}") int parallelism) {
        if (pepper == null || pepper.length() < 32) {
            throw new IllegalStateException("PASSWORD_PEPPER must be configured with at least 32 characters");
        }
        this.pepperBytes = pepper.getBytes(StandardCharsets.UTF_8);
        this.argon2Encoder = new Argon2PasswordEncoder(16, 32, parallelism, memoryKb, iterations);
        // Pre-computed dummy hash for constant-time login mitigation against user enumeration
        this.dummyArgon2Hash = this.argon2Encoder.encode("dummy-constant-time-password");
    }

    public String hashPassword(String rawPassword) {
        return withBulkhead(() -> argon2Encoder.encode(applyPepper(rawPassword)));
    }

    public boolean verifyPassword(String rawPassword, String storedHash) {
        return withBulkhead(() -> argon2Encoder.matches(applyPepper(rawPassword), storedHash));
    }

    public void runDummyPasswordCheck() {
        withBulkhead(() -> argon2Encoder.matches("dummy-attempt", dummyArgon2Hash));
    }

    private <T> T withBulkhead(java.util.function.Supplier<T> action) {
        try {
            if (!argon2Bulkhead.tryAcquire(2, TimeUnit.SECONDS)) {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Server busy, try again");
            }
            try {
                return action.get();
            } finally {
                argon2Bulkhead.release();
            }
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Server busy, try again");
        }
    }

    public String generateSixDigitOtp() {
        int code = secureRandom.nextInt(1_000_000);
        return String.format("%06d", code);
    }

    public String generateRefreshToken() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public String hmacSha256(String value) {
        try {
            Mac mac = Mac.getInstance(HMAC_ALGO);
            mac.init(new SecretKeySpec(pepperBytes, HMAC_ALGO));
            byte[] digest = mac.doFinal(value.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(digest);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to compute HMAC", ex);
        }
    }

    public boolean constantTimeEquals(String expectedHash, String rawCandidate) {
        String candidateHash = hmacSha256(rawCandidate);
        return MessageDigest.isEqual(
                expectedHash.getBytes(StandardCharsets.UTF_8),
                candidateHash.getBytes(StandardCharsets.UTF_8)
        );
    }

    private String applyPepper(String rawPassword) {
        return hmacSha256(rawPassword);
    }
}
