package com.mymatch.profile.controller;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.mymatch.profile.entity.UserProfileEntity;
import com.mymatch.profile.repository.UserProfileRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@RestController
@RequestMapping("/api/v1/users/profile")
public class ProfileController {

    private static final String[] SPECIALS = {"@", "#", "&", "*", "$", "%", "!"};
    private static final String[] EMBLEMS = {"💎", "✨", "🌿", "🔥", "🌙", "🦋", "⚡", "👑"};

    private final UserProfileRepository repository;

    public ProfileController(UserProfileRepository repository) {
        this.repository = repository;
    }

    @JsonIgnoreProperties(ignoreUnknown = false)
    public record WelcomeProfileRequest(
            @NotBlank @Size(min = 1, max = 50) String displayName,
            @NotNull @Min(18) @Max(120) Integer age,
            @NotBlank @Pattern(regexp = "MALE|FEMALE|TRANS|OTHER") String identityType,
            @NotBlank @Pattern(regexp = "^[A-Z]{2}$") String countryCode
    ) {}

    public record WelcomeProfileResponse(
            String userId,
            String displayName,
            Integer age,
            String identityType,
            String countryCode,
            String uniqueMemberId
    ) {
        static WelcomeProfileResponse from(UserProfileEntity e) {
            return new WelcomeProfileResponse(
                    e.getUserId(),
                    e.getDisplayName(),
                    e.getAge(),
                    e.getIdentityType(),
                    e.getCountryCode(),
                    e.getUniqueMemberId()
            );
        }
    }

    @GetMapping("/me")
    public ResponseEntity<WelcomeProfileResponse> getMyProfile(Authentication auth) {
        UserProfileEntity entity = repository.findById(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not set"));
        return ResponseEntity.ok(WelcomeProfileResponse.from(entity));
    }

    @PostMapping("/welcome")
    public ResponseEntity<WelcomeProfileResponse> saveWelcomeProfile(
            Authentication auth,
            @Valid @RequestBody WelcomeProfileRequest request) {
        String userId = auth.getName();
        UserProfileEntity entity = repository.findById(userId).orElseGet(() -> {
            UserProfileEntity fresh = new UserProfileEntity();
            fresh.setUserId(userId);
            fresh.setUniqueMemberId(generateUniqueMemberId(userId, request.identityType()));
            return fresh;
        });

        entity.setDisplayName(request.displayName().trim());
        entity.setAge(request.age());
        entity.setIdentityType(request.identityType());
        entity.setCountryCode(request.countryCode());
        if (entity.getUniqueMemberId() == null) {
            entity.setUniqueMemberId(generateUniqueMemberId(userId, request.identityType()));
        }

        UserProfileEntity saved = repository.save(entity);
        return ResponseEntity.ok(WelcomeProfileResponse.from(saved));
    }

    /**
     * Generates a deterministic, unique per-user ID containing:
     * Alphabet + Number + Special Character + Emoji (e.g. MM-K7@9R#💎)
     */
    private String generateUniqueMemberId(String userId, String identityType) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256")
                    .digest((userId + ":" + identityType).getBytes(StandardCharsets.UTF_8));
            char alpha1 = (char) ('A' + (Byte.toUnsignedInt(hash[0]) % 26));
            char alpha2 = (char) ('A' + (Byte.toUnsignedInt(hash[1]) % 26));
            int num1 = Byte.toUnsignedInt(hash[2]) % 10;
            int num2 = Byte.toUnsignedInt(hash[3]) % 10;
            String special1 = SPECIALS[Byte.toUnsignedInt(hash[4]) % SPECIALS.length];
            String special2 = SPECIALS[Byte.toUnsignedInt(hash[5]) % SPECIALS.length];
            String emblem = EMBLEMS[Byte.toUnsignedInt(hash[6]) % EMBLEMS.length];
            return "MM-" + alpha1 + num1 + special1 + num2 + alpha2 + special2 + emblem;
        } catch (Exception ex) {
            throw new IllegalStateException("Could not generate member ID", ex);
        }
    }
}
