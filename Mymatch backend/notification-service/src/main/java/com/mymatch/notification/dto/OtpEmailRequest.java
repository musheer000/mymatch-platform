package com.mymatch.notification.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record OtpEmailRequest(
        @NotBlank @Email String toEmail,
        @NotBlank @Pattern(regexp = "^\\d{6}$", message = "OTP must be 6 digits") String otpCode,
        @NotNull Purpose purpose
) {
    public enum Purpose {
        REGISTRATION,
        LOGIN_MFA,
        PASSWORD_RESET
    }
}
