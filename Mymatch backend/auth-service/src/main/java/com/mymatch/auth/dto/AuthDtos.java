package com.mymatch.auth.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.mymatch.auth.entity.EmailOtp;
import com.mymatch.auth.entity.User;
import jakarta.validation.constraints.*;

public final class AuthDtos {

    private AuthDtos() {}

    @JsonIgnoreProperties(ignoreUnknown = false)
    public record RegisterRequest(
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(min = 12, max = 128, message = "Password must be 12-128 characters") String password,
            @NotNull User.Role role
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = false)
    public record VerifyOtpRequest(
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Pattern(regexp = "^\\d{6}$", message = "OTP must be 6 digits") String otpCode,
            @NotNull EmailOtp.Purpose purpose
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = false)
    public record LoginRequest(
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(min = 1, max = 128) String password,
            @Pattern(regexp = "^\\d{6}$", message = "OTP must be 6 digits") String otpCode
    ) {}

    public record UserResponse(
            String id,
            String email,
            User.Role role,
            boolean emailVerified,
            boolean mfaEnabled
    ) {
        public static UserResponse from(User user) {
            return new UserResponse(
                    user.getId(),
                    user.getEmail(),
                    user.getRole(),
                    user.isEmailVerified(),
                    user.isMfaEnabled()
            );
        }
    }

    public record AuthResult(
            String message,
            boolean mfaRequired,
            UserResponse user,
            String accessToken,
            String refreshToken
    ) {}

    public record PublicAuthResponse(
            String message,
            boolean mfaRequired,
            UserResponse user
    ) {}
}
