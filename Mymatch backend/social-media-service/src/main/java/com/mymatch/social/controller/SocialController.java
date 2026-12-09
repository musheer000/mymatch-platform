package com.mymatch.social.controller;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.mymatch.social.entity.DailyPlanEntity;
import com.mymatch.social.entity.DailyStoryEntity;
import com.mymatch.social.entity.LifestylePinEntity;
import com.mymatch.social.repository.DailyPlanRepository;
import com.mymatch.social.repository.DailyStoryRepository;
import com.mymatch.social.repository.LifestylePinRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class SocialController {

    private final DailyPlanRepository planRepository;
    private final LifestylePinRepository pinRepository;
    private final DailyStoryRepository storyRepository;

    public SocialController(
            DailyPlanRepository planRepository,
            LifestylePinRepository pinRepository,
            DailyStoryRepository storyRepository) {
        this.planRepository = planRepository;
        this.pinRepository = pinRepository;
        this.storyRepository = storyRepository;
    }

    @JsonIgnoreProperties(ignoreUnknown = false)
    public record DailyPlanRequest(
            @NotBlank @Size(max = 500) String planSummary,
            @Size(max = 500) String outfitTagsJson,
            @Size(max = 255) String outfitObjectKey,
            @Min(1) @Max(4) Integer minTrustLevel
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = false)
    public record CreatePinRequest(
            @NotNull LifestylePinEntity.PinType pinType,
            @Size(max = 32) String boardTheme,
            @Size(max = 48) String boardCategory,
            @NotBlank @Size(max = 255) String mediaObjectKey,
            @Size(max = 1000) String caption,
            @Min(1) @Max(4) Integer minTrustLevel
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = false)
    public record CreateStoryRequest(
            @NotBlank @Size(max = 255) String mediaObjectKey,
            @Min(1) @Max(4) Integer minTrustLevel
    ) {}

    @PostMapping("/daily-plan")
    public ResponseEntity<DailyPlanEntity> upsertTodayPlan(
            Authentication auth,
            @Valid @RequestBody DailyPlanRequest request) {
        String authorId = auth.getName();
        LocalDate today = LocalDate.now();
        DailyPlanEntity plan = planRepository.findByAuthorIdAndPlanDate(authorId, today)
                .orElseGet(DailyPlanEntity::new);
        plan.setAuthorId(authorId);
        plan.setPlanDate(today);
        plan.setPlanSummary(request.planSummary().trim());
        plan.setOutfitTags(request.outfitTagsJson() != null ? request.outfitTagsJson() : "[]");
        plan.setOutfitObjectKey(request.outfitObjectKey());
        plan.setMinTrustLevel(request.minTrustLevel() != null ? request.minTrustLevel() : 2);
        return ResponseEntity.ok(planRepository.save(plan));
    }

    @GetMapping("/daily-plan/me")
    public ResponseEntity<List<DailyPlanEntity>> myPlans(Authentication auth) {
        return ResponseEntity.ok(planRepository.findTop20ByAuthorIdOrderByPlanDateDesc(auth.getName()));
    }

    @PostMapping("/pins")
    public ResponseEntity<LifestylePinEntity> createPin(
            Authentication auth,
            @Valid @RequestBody CreatePinRequest request) {
        LifestylePinEntity pin = new LifestylePinEntity();
        pin.setAuthorId(auth.getName());
        pin.setPinType(request.pinType());
        pin.setBoardTheme(request.boardTheme() != null && !request.boardTheme().isBlank()
                ? request.boardTheme().trim().toLowerCase() : "plum");
        pin.setBoardCategory(request.boardCategory() != null && !request.boardCategory().isBlank()
                ? request.boardCategory().trim() : "Lifestyle");
        pin.setMediaObjectKey(request.mediaObjectKey().trim());
        pin.setCaption(request.caption());
        pin.setMinTrustLevel(request.minTrustLevel() != null ? request.minTrustLevel() : 1);
        return ResponseEntity.status(HttpStatus.CREATED).body(pinRepository.save(pin));
    }

    @GetMapping("/pins")
    public ResponseEntity<List<LifestylePinEntity>> boardPins(
            @RequestParam(defaultValue = "4") @Min(1) @Max(4) int trustTier) {
        return ResponseEntity.ok(
                pinRepository.findTop30ByMinTrustLevelLessThanEqualOrderByCreatedAtDesc(trustTier)
        );
    }

    @GetMapping("/pins/me")
    public ResponseEntity<List<LifestylePinEntity>> myPins(Authentication auth) {
        return ResponseEntity.ok(pinRepository.findTop30ByAuthorIdOrderByCreatedAtDesc(auth.getName()));
    }

    @PostMapping("/stories")
    public ResponseEntity<DailyStoryEntity> createStory(
            Authentication auth,
            @Valid @RequestBody CreateStoryRequest request) {
        DailyStoryEntity story = new DailyStoryEntity();
        story.setAuthorId(auth.getName());
        story.setMediaObjectKey(request.mediaObjectKey());
        story.setMinTrustLevel(request.minTrustLevel() != null ? request.minTrustLevel() : 3);
        story.setExpiresAt(Instant.now().plus(24, ChronoUnit.HOURS));
        return ResponseEntity.status(HttpStatus.CREATED).body(storyRepository.save(story));
    }

    @GetMapping("/stories")
    public ResponseEntity<List<DailyStoryEntity>> activeStories(
            @RequestParam(defaultValue = "3") @Min(1) @Max(4) int trustTier) {
        return ResponseEntity.ok(
                storyRepository.findTop20ByExpiresAtAfterAndMinTrustLevelLessThanEqualOrderByCreatedAtDesc(
                        Instant.now(), trustTier)
        );
    }
}
