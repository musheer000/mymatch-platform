package com.mymatch.social.controller;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.mymatch.social.entity.DailyPlanEntity;
import com.mymatch.social.entity.DailyStoryEntity;
import com.mymatch.social.entity.PostReelEntity;
import com.mymatch.social.repository.DailyPlanRepository;
import com.mymatch.social.repository.DailyStoryRepository;
import com.mymatch.social.repository.PostReelRepository;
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
    private final PostReelRepository postReelRepository;
    private final DailyStoryRepository storyRepository;

    public SocialController(
            DailyPlanRepository planRepository,
            PostReelRepository postReelRepository,
            DailyStoryRepository storyRepository) {
        this.planRepository = planRepository;
        this.postReelRepository = postReelRepository;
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
    public record CreatePostRequest(
            @NotNull PostReelEntity.MediaType mediaType,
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

    @PostMapping({"/posts", "/reels"})
    public ResponseEntity<PostReelEntity> createPostOrReel(
            Authentication auth,
            @Valid @RequestBody CreatePostRequest request) {
        PostReelEntity entity = new PostReelEntity();
        entity.setAuthorId(auth.getName());
        entity.setMediaType(request.mediaType());
        entity.setMediaObjectKey(request.mediaObjectKey());
        entity.setCaption(request.caption());
        entity.setMinTrustLevel(request.minTrustLevel() != null ? request.minTrustLevel() : 1);
        return ResponseEntity.status(HttpStatus.CREATED).body(postReelRepository.save(entity));
    }

    @GetMapping({"/posts", "/reels"})
    public ResponseEntity<List<PostReelEntity>> feed(
            @RequestParam(defaultValue = "1") @Min(1) @Max(4) int trustTier) {
        return ResponseEntity.ok(
                postReelRepository.findTop30ByMinTrustLevelLessThanEqualOrderByCreatedAtDesc(trustTier)
        );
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
