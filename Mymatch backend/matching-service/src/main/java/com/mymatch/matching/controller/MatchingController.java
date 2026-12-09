package com.mymatch.matching.controller;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.mymatch.matching.entity.MatchEntity;
import com.mymatch.matching.entity.TrustRelationshipEntity;
import com.mymatch.matching.repository.MatchRepository;
import com.mymatch.matching.repository.TrustRelationshipRepository;
import com.mymatch.matching.service.AiInsightService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Deterministic Fashion, Body-Fit & Lifestyle Matching + Trust Ladder Controller (Zero AI).
 */
@RestController
@RequestMapping("/api/v1")
public class MatchingController {

    private final MatchRepository matchRepository;
    private final TrustRelationshipRepository trustRepository;
    private final AiInsightService aiInsightService;

    public MatchingController(
            MatchRepository matchRepository,
            TrustRelationshipRepository trustRepository,
            AiInsightService aiInsightService) {
        this.matchRepository = matchRepository;
        this.trustRepository = trustRepository;
        this.aiInsightService = aiInsightService;
    }

    @JsonIgnoreProperties(ignoreUnknown = false)
    public record CompatibilityRequest(
            @NotBlank String targetUserId,
            @NotEmpty List<String> myFashionStyles,
            @NotEmpty List<String> targetFashionStyles,
            @NotEmpty List<String> myLifestyleTags,
            @NotEmpty List<String> targetLifestyleTags,
            @Min(100) @Max(250) int myHeightCm,
            @Min(100) @Max(250) int targetHeightCm
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = false)
    public record TrustLevelRequest(
            @NotNull @Min(1) @Max(4) Integer trustLevel
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = false)
    public record AiInsightRequest(
            @Min(0) @Max(100) double overallScore,
            @Min(0) @Max(100) double fashionScore,
            @Min(0) @Max(100) double lifestyleScore,
            List<String> sharedStyles,
            List<String> sharedLifestyle
    ) {}

    @PostMapping("/matches/ai-insight")
    public ResponseEntity<AiInsightService.AiInsightResponse> generateAiInsight(
            @Valid @RequestBody AiInsightRequest req) {
        return ResponseEntity.ok(aiInsightService.generateInsight(
                req.overallScore(),
                req.fashionScore(),
                req.lifestyleScore(),
                req.sharedStyles() != null ? req.sharedStyles() : List.of(),
                req.sharedLifestyle() != null ? req.sharedLifestyle() : List.of()
        ));
    }

    @PostMapping("/matches/score")
    public ResponseEntity<MatchEntity> computeAndSaveMatch(
            Authentication auth,
            @Valid @RequestBody CompatibilityRequest req) {
        String myId = auth.getName();
        String a = myId.compareTo(req.targetUserId()) <= 0 ? myId : req.targetUserId();
        String b = myId.compareTo(req.targetUserId()) <= 0 ? req.targetUserId() : myId;

        double fashion = jaccardPercent(req.myFashionStyles(), req.targetFashionStyles());
        double lifestyle = jaccardPercent(req.myLifestyleTags(), req.targetLifestyleTags());
        double fitHarmony = Math.max(0.0, 100.0 - Math.abs(req.myHeightCm() - req.targetHeightCm()) * 2.2);
        double overall = fashion * 0.40 + fitHarmony * 0.30 + lifestyle * 0.30;

        MatchEntity match = matchRepository.findByUserAIdAndUserBId(a, b).orElseGet(MatchEntity::new);
        match.setUserAId(a);
        match.setUserBId(b);
        match.setFashionScore(BigDecimal.valueOf(fashion).setScale(2, RoundingMode.HALF_UP));
        match.setLifestyleScore(BigDecimal.valueOf(lifestyle).setScale(2, RoundingMode.HALF_UP));
        match.setOverallScore(BigDecimal.valueOf(overall).setScale(2, RoundingMode.HALF_UP));
        match.setStatus(overall >= 60.0 ? MatchEntity.Status.MATCHED : MatchEntity.Status.PENDING);

        return ResponseEntity.ok(matchRepository.save(match));
    }

    @GetMapping("/matches/me")
    public ResponseEntity<List<MatchEntity>> myMatches(Authentication auth) {
        String id = auth.getName();
        return ResponseEntity.ok(matchRepository.findTop30ByUserAIdOrUserBIdOrderByOverallScoreDesc(id, id));
    }

    @PostMapping("/trust/{viewerId}")
    public ResponseEntity<TrustRelationshipEntity> setTrustLevel(
            Authentication auth,
            @PathVariable String viewerId,
            @Valid @RequestBody TrustLevelRequest req) {
        String ownerId = auth.getName();
        TrustRelationshipEntity rel = trustRepository.findByOwnerIdAndViewerId(ownerId, viewerId)
                .orElseGet(TrustRelationshipEntity::new);
        rel.setOwnerId(ownerId);
        rel.setViewerId(viewerId);
        rel.setTrustLevel(req.trustLevel());
        return ResponseEntity.ok(trustRepository.save(rel));
    }

    @GetMapping("/trust/me")
    public ResponseEntity<List<TrustRelationshipEntity>> myTrustList(Authentication auth) {
        return ResponseEntity.ok(trustRepository.findByOwnerId(auth.getName()));
    }

    private double jaccardPercent(List<String> first, List<String> second) {
        Set<String> s1 = new HashSet<>();
        first.forEach(v -> s1.add(v.trim().toLowerCase()));
        Set<String> s2 = new HashSet<>();
        second.forEach(v -> s2.add(v.trim().toLowerCase()));
        Set<String> union = new HashSet<>(s1);
        union.addAll(s2);
        if (union.isEmpty()) return 0.0;
        s1.retainAll(s2);
        return (s1.size() * 100.0) / union.size();
    }
}
