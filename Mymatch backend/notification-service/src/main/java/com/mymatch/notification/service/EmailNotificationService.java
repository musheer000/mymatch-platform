package com.mymatch.notification.service;

import com.mymatch.notification.dto.OtpEmailRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailNotificationService {

    private static final Logger log = LoggerFactory.getLogger(EmailNotificationService.class);

    private final JavaMailSender mailSender;
    private final String fromAddress;

    public EmailNotificationService(
            JavaMailSender mailSender,
            @Value("${SMTP_FROM:no-reply@mymatch.local}") String fromAddress) {
        this.mailSender = mailSender;
        this.fromAddress = fromAddress;
    }

    @Async("otpMailExecutor")
    public void sendOtpEmail(OtpEmailRequest request) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromAddress);
        message.setTo(request.toEmail());
        message.setSubject(buildSubject(request.purpose()));
        message.setText(buildBody(request.otpCode(), request.purpose()));

        mailSender.send(message);
        // Rule 12: Never log OTP codes, passwords, or sensitive PII
        log.info("OTP email dispatched for purpose={}", request.purpose());
    }

    private String buildSubject(OtpEmailRequest.Purpose purpose) {
        return switch (purpose) {
            case REGISTRATION -> "MyMatch — Verify Your Email";
            case LOGIN_MFA -> "MyMatch — Your 2-Step Verification Code";
            case PASSWORD_RESET -> "MyMatch — Password Reset Code";
        };
    }

    private String buildBody(String otpCode, OtpEmailRequest.Purpose purpose) {
        return """
                Your MyMatch verification code for %s is:

                %s

                This code expires in 5 minutes. Never share this code with anyone.
                """.formatted(purpose.name(), otpCode);
    }
}
