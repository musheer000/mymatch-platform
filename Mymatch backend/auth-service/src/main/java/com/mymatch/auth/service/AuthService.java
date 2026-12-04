package com.mymatch.auth.service;

import com.mymatch.auth.dto.AuthDtos.*;
import com.mymatch.auth.entity.EmailOtp;
import com.mymatch.auth.entity.RefreshToken;
import com.mymatch.auth.entity.User;
import com.mymatch.auth.repository.EmailOtpRepository;
import com.mymatch.auth.repository.RefreshTokenRepository;
import com.mymatch.auth.repository.UserRepository;
import com.mymatch.auth.security.CryptoService;
import com.mymatch.auth.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Map;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final EmailOtpRepository otpRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final CryptoService cryptoService;
    private final JwtService jwtService;
    private final RestClient notificationClient;
    private final long otpExpirySeconds;
    private final int otpMaxAttempts;
    private final long refreshExpirationMs;

    public AuthService(
            UserRepository userRepository,
            EmailOtpRepository otpRepository,
            RefreshTokenRepository refreshTokenRepository,
            CryptoService cryptoService,
            JwtService jwtService,
            RestClient.Builder restClientBuilder,
            @Value("${mymatch.notification.base-url:http://notification-service:8086}") String notificationBaseUrl,
            @Value("${mymatch.auth.otp.expiry-seconds:300}") long otpExpirySeconds,
            @Value("${mymatch.auth.otp.max-attempts:5}") int otpMaxAttempts,
            @Value("${mymatch.auth.jwt.refresh-expiration-ms:604800000}") long refreshExpirationMs) {
        this.userRepository = userRepository;
        this.otpRepository = otpRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.cryptoService = cryptoService;
        this.jwtService = jwtService;
        var factory = new org.springframework.http.client.SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(java.time.Duration.ofSeconds(2));
        factory.setReadTimeout(java.time.Duration.ofSeconds(3));
        this.notificationClient = restClientBuilder
                .baseUrl(notificationBaseUrl)
                .requestFactory(factory)
                .build();
        this.otpExpirySeconds = otpExpirySeconds;
        this.otpMaxAttempts = otpMaxAttempts;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    @Transactional
    public PublicAuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();

        if (!userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            User user = new User();
            user.setEmail(normalizedEmail);
            user.setPasswordHash(cryptoService.hashPassword(request.password()));
            user.setRole(request.role());
            user.setEmailVerified(false);
            userRepository.save(user);

            issueAndSendOtp(normalizedEmail, EmailOtp.Purpose.REGISTRATION);
        }

        // Generic response prevents account enumeration (Rule 04)
        return new PublicAuthResponse(
                "If this email is eligible, a verification code has been sent.",
                true,
                null
        );
    }

    @Transactional
    public PublicAuthResponse verifyOtp(VerifyOtpRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        EmailOtp otp = otpRepository
                .findTopByEmailIgnoreCaseAndPurposeAndConsumedFalseOrderByCreatedAtDesc(normalizedEmail, request.purpose())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired code"));

        if (otp.getExpiresAt().isBefore(Instant.now()) || otp.getAttempts() >= otpMaxAttempts) {
            otp.setConsumed(true);
            otpRepository.save(otp);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired code");
        }

        if (!cryptoService.constantTimeEquals(otp.getOtpHash(), request.otpCode())) {
            otp.setAttempts(otp.getAttempts() + 1);
            if (otp.getAttempts() >= otpMaxAttempts) {
                otp.setConsumed(true);
            }
            otpRepository.save(otp);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired code");
        }

        otp.setConsumed(true);
        otpRepository.save(otp);

        if (request.purpose() == EmailOtp.Purpose.REGISTRATION) {
            User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired code"));
            user.setEmailVerified(true);
            userRepository.save(user);
        }

        return new PublicAuthResponse("Verification successful.", false, null);
    }

    @Transactional
    public AuthResult login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail).orElse(null);

        if (user == null) {
            cryptoService.runDummyPasswordCheck();
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid login");
        }

        if (user.isAccountLocked() || !cryptoService.verifyPassword(request.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid login");
        }

        if (!user.isEmailVerified()) {
            issueAndSendOtp(normalizedEmail, EmailOtp.Purpose.REGISTRATION);
            return new AuthResult("Email verification required.", true, null, null, null);
        }

        if (user.isMfaEnabled()) {
            if (request.otpCode() == null || request.otpCode().isBlank()) {
                issueAndSendOtp(normalizedEmail, EmailOtp.Purpose.LOGIN_MFA);
                return new AuthResult("2-step verification code sent to email.", true, null, null, null);
            }
            verifyOtp(new VerifyOtpRequest(normalizedEmail, request.otpCode(), EmailOtp.Purpose.LOGIN_MFA));
        }

        return issueTokens(user);
    }

    @Transactional
    public AuthResult refresh(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid session");
        }

        String tokenHash = cryptoService.hmacSha256(rawRefreshToken);
        RefreshToken existing = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid session"));

        // Reuse detection: if already revoked, revoke all sessions for this user immediately
        if (existing.isRevoked() || existing.getExpiresAt().isBefore(Instant.now())) {
            refreshTokenRepository.revokeAllByUserId(existing.getUserId());
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid session");
        }

        existing.setRevoked(true);
        refreshTokenRepository.save(existing);

        User user = userRepository.findById(existing.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid session"));

        return issueTokens(user);
    }

    @Transactional
    public void logout(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            return;
        }
        String tokenHash = cryptoService.hmacSha256(rawRefreshToken);
        refreshTokenRepository.findByTokenHash(tokenHash).ifPresent(token -> {
            token.setRevoked(true);
            refreshTokenRepository.save(token);
        });
    }

    public UserResponse getProfile(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid session"));
        return UserResponse.from(user);
    }

    private AuthResult issueTokens(User user) {
        String accessToken = jwtService.generateAccessToken(user);
        String rawRefreshToken = cryptoService.generateRefreshToken();

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUserId(user.getId());
        refreshToken.setTokenHash(cryptoService.hmacSha256(rawRefreshToken));
        refreshToken.setExpiresAt(Instant.now().plusMillis(refreshExpirationMs));
        refreshTokenRepository.save(refreshToken);

        return new AuthResult("Login successful.", false, UserResponse.from(user), accessToken, rawRefreshToken);
    }

    private void issueAndSendOtp(String email, EmailOtp.Purpose purpose) {
        String rawOtp = cryptoService.generateSixDigitOtp();

        EmailOtp otp = new EmailOtp();
        otp.setEmail(email);
        otp.setOtpHash(cryptoService.hmacSha256(rawOtp));
        otp.setPurpose(purpose);
        otp.setExpiresAt(Instant.now().plusSeconds(otpExpirySeconds));
        otpRepository.save(otp);

        notificationClient.post()
                .uri("/internal/notify/otp")
                .body(Map.of(
                        "toEmail", email,
                        "otpCode", rawOtp,
                        "purpose", purpose.name()
                ))
                .retrieve()
                .toBodilessEntity();
    }
}
