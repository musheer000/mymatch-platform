package com.mymatch.profile.controller;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.ObjectMapper;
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
import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/v1/users/profile")
public class ProfileController {

    private static final String[] SPECIALS = {"@", "#", "&", "*", "$", "%", "!"};
    private static final String[] EMBLEMS = {"💎", "✨", "🌿", "🔥", "🌙", "🦋", "⚡", "👑"};
    private static final java.util.regex.Pattern SAFE_IMAGE_DATA_URI =
            java.util.regex.Pattern.compile("^data:image/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$");

    private final UserProfileRepository repository;
    private final ObjectMapper objectMapper;

    public ProfileController(UserProfileRepository repository, ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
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

    @JsonIgnoreProperties(ignoreUnknown = false)
    public record StoryDetails(
            @NotBlank @Size(max = 50) String firstName,
            @NotBlank @Size(max = 50) String lastName,
            @NotBlank @Size(max = 40) String nickName,
            @NotNull @Min(100) @Max(250) Integer heightCm,
            @NotNull @Min(30) @Max(250) Integer weightKg,
            @NotBlank @Size(max = 800) String aboutSelf,
            @NotBlank @Size(max = 100) String jobDesignation,
            @NotBlank @Size(max = 150) String collegeLife,
            @NotBlank @Size(max = 120) String culture,
            @NotBlank @Size(max = 600) String presentStory,
            @NotBlank @Size(max = 40) String feelingMood,
            @NotBlank @Size(max = 200) String feelingNote,
            @Min(0) @Max(200) Integer bodyCount,
            @Min(0) @Max(100) Integer breakupsCount,
            @Size(max = 250) String address,
            @Size(max = 30) String phoneNumber
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = false)
    public record PrivacyControls(
            @NotNull @Min(2) @Max(5) Integer addressTier,     // 5 = Only Me
            @NotNull @Min(2) @Max(5) Integer phoneTier,
            @NotNull @Min(2) @Max(5) Integer historyTier,     // bodyCount + breakups
            @NotNull @Min(1) @Max(5) Integer favoritesTier
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = false)
    public record FullProfileRequest(
            @NotNull @Valid StoryDetails story,
            @NotNull @Valid PrivacyControls privacy,
            @NotBlank String standingPhoto,
            @Size(max = 4) List<String> favoritePhotos,
            @AssertTrue(message = "You must accept the privacy & community terms") boolean termsAccepted
    ) {}

    public record FullProfileResponse(
            String userId,
            String displayName,
            Integer age,
            String identityType,
            String countryCode,
            String uniqueMemberId,
            StoryDetails story,
            PrivacyControls privacy,
            String standingPhoto,
            List<String> favoritePhotos,
            boolean termsAccepted
    ) {}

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

    @PutMapping("/full")
    public ResponseEntity<FullProfileResponse> saveFullProfile(
            Authentication auth,
            @Valid @RequestBody FullProfileRequest request) {
        validateImageUri(request.standingPhoto(), "Standing photo");
        List<String> favs = request.favoritePhotos() != null ? request.favoritePhotos() : List.of();
        for (String fav : favs) {
            validateImageUri(fav, "Favorite photo");
        }

        UserProfileEntity entity = repository.findById(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Complete welcome card first"));

        try {
            entity.setFullStoryJson(objectMapper.writeValueAsString(request.story()));
            entity.setPrivacyControlsJson(objectMapper.writeValueAsString(request.privacy()));
            entity.setStandingPhoto(request.standingPhoto());
            entity.setFavoritePhotosJson(objectMapper.writeValueAsString(favs));
            entity.setTermsAccepted(true);
            if (entity.getTermsAcceptedAt() == null) {
                entity.setTermsAcceptedAt(Instant.now());
            }
            UserProfileEntity saved = repository.save(entity);
            return ResponseEntity.ok(toFullResponse(saved));
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid profile payload");
        }
    }

    @GetMapping("/full")
    public ResponseEntity<FullProfileResponse> getFullProfile(Authentication auth) {
        UserProfileEntity entity = repository.findById(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not set"));
        if (entity.getFullStoryJson() == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Full story not completed yet");
        }
        return ResponseEntity.ok(toFullResponse(entity));
    }

    /**
     * Rule 05: Server-side Trust Ladder enforcement.
     * Filters sensitive fields (address, phoneNumber, bodyCount, breakupsCount, favorites)
     * according to the viewer's trust tier (1..4).
     */
    @GetMapping("/preview")
    public ResponseEntity<FullProfileResponse> previewByTrustTier(
            Authentication auth,
            @RequestParam(defaultValue = "1") @Min(1) @Max(4) int tier) {
        UserProfileEntity entity = repository.findById(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not set"));
        if (entity.getFullStoryJson() == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Full story not completed yet");
        }
        FullProfileResponse full = toFullResponse(entity);
        PrivacyControls p = full.privacy();
        StoryDetails s = full.story();

        StoryDetails filtered = new StoryDetails(
                s.firstName(),
                tier >= 2 ? s.lastName() : null,
                s.nickName(),
                s.heightCm(),
                s.weightKg(),
                s.aboutSelf(),
                s.jobDesignation(),
                s.collegeLife(),
                s.culture(),
                s.presentStory(),
                s.feelingMood(),
                s.feelingNote(),
                tier >= p.historyTier() ? s.bodyCount() : null,
                tier >= p.historyTier() ? s.breakupsCount() : null,
                tier >= p.addressTier() ? s.address() : null,
                tier >= p.phoneTier() ? s.phoneNumber() : null
        );

        List<String> filteredFavs = tier >= p.favoritesTier() ? full.favoritePhotos() : List.of();
        return ResponseEntity.ok(new FullProfileResponse(
                full.userId(), full.displayName(), full.age(), full.identityType(),
                full.countryCode(), full.uniqueMemberId(),
                filtered, p, full.standingPhoto(), filteredFavs, full.termsAccepted()
        ));
    }

    @GetMapping("/discover")
    public ResponseEntity<List<FullProfileResponse>> discoverProfiles(Authentication auth) {
        String myId = auth.getName();
        List<FullProfileResponse> results = repository
                .findTop20ByUserIdNotAndTermsAcceptedTrueOrderByUpdatedAtDesc(myId)
                .stream()
                .filter(e -> e.getFullStoryJson() != null && e.getPrivacyControlsJson() != null)
                .map(e -> filterByTier(toFullResponse(e), 1))
                .toList();
        return ResponseEntity.ok(results);
    }

    private FullProfileResponse filterByTier(FullProfileResponse full, int tier) {
        PrivacyControls p = full.privacy();
        StoryDetails s = full.story();
        StoryDetails filtered = new StoryDetails(
                s.firstName(),
                tier >= 2 ? s.lastName() : null,
                s.nickName(),
                s.heightCm(),
                s.weightKg(),
                s.aboutSelf(),
                s.jobDesignation(),
                s.collegeLife(),
                s.culture(),
                s.presentStory(),
                s.feelingMood(),
                s.feelingNote(),
                tier >= p.historyTier() ? s.bodyCount() : null,
                tier >= p.historyTier() ? s.breakupsCount() : null,
                tier >= p.addressTier() ? s.address() : null,
                tier >= p.phoneTier() ? s.phoneNumber() : null
        );
        List<String> filteredFavs = tier >= p.favoritesTier() ? full.favoritePhotos() : List.of();
        return new FullProfileResponse(
                full.userId(), full.displayName(), full.age(), full.identityType(),
                full.countryCode(), full.uniqueMemberId(),
                filtered, p, full.standingPhoto(), filteredFavs, full.termsAccepted()
        );
    }

    private void validateImageUri(String dataUri, String label) {
        if (dataUri == null || dataUri.length() > 1_800_000 || !SAFE_IMAGE_DATA_URI.matcher(dataUri).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, label + " must be a valid JPEG/PNG/WEBP image");
        }
    }

    private FullProfileResponse toFullResponse(UserProfileEntity e) {
        try {
            StoryDetails story = objectMapper.readValue(e.getFullStoryJson(), StoryDetails.class);
            PrivacyControls privacy = objectMapper.readValue(e.getPrivacyControlsJson(), PrivacyControls.class);
            List<String> favs = e.getFavoritePhotosJson() != null
                    ? objectMapper.readValue(e.getFavoritePhotosJson(),
                            objectMapper.getTypeFactory().constructCollectionType(List.class, String.class))
                    : List.of();
            return new FullProfileResponse(
                    e.getUserId(), e.getDisplayName(), e.getAge(), e.getIdentityType(),
                    e.getCountryCode(), e.getUniqueMemberId(),
                    story, privacy, e.getStandingPhoto(), favs, e.isTermsAccepted()
            );
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not read profile");
        }
    }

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
