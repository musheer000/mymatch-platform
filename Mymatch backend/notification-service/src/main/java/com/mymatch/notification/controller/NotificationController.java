package com.mymatch.notification.controller;

import com.mymatch.notification.dto.OtpEmailRequest;
import com.mymatch.notification.service.EmailNotificationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/internal/notify")
public class NotificationController {

    private final EmailNotificationService emailNotificationService;

    public NotificationController(EmailNotificationService emailNotificationService) {
        this.emailNotificationService = emailNotificationService;
    }

    @PostMapping("/otp")
    public ResponseEntity<Void> sendOtp(@Valid @RequestBody OtpEmailRequest request) {
        emailNotificationService.sendOtpEmail(request);
        return ResponseEntity.accepted().build();
    }
}
