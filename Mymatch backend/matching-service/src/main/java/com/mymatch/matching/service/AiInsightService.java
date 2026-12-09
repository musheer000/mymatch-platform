package com.mymatch.matching.service;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AiInsightService {

    public record AiInsightResponse(
            String provider,
            String synergySummary,
            String outfitVibe,
            List<String> icebreakers
    ) {}

    public AiInsightResponse generateInsight(
            double overallScore,
            double fashionScore,
            double lifestyleScore,
            List<String> sharedStyles,
            List<String> sharedLifestyle
    ) {
        String styleText = sharedStyles.isEmpty() ? "eclectic personal style" : String.join(", ", sharedStyles);
        String lifeText = sharedLifestyle.isEmpty() ? "everyday curiosity" : String.join(", ", sharedLifestyle);

        String tierLabel = overallScore >= 80.0
                ? "rare kindred resonance"
                : overallScore >= 60.0
                ? "strong lifestyle alignment"
                : "intriguing complementary contrast";

        String synergySummary = String.format(
                "At %.1f%% compatibility, you two share a %s. Your %.0f%% fashion overlap (%s) and %.0f%% lifestyle rhythm (%s) create a natural bridge for trust-first connection.",
                overallScore, tierLabel, fashionScore, styleText, lifestyleScore, lifeText
        );

        String outfitVibe = fashionScore >= 60.0
                ? String.format("Effortless visual harmony around %s — great potential for coordinated coffee or gallery fits.", styleText)
                : String.format("Distinct wardrobes (%s) that balance each other with fresh perspective.", styleText);

        List<String> icebreakers = List.of(
                String.format("I noticed we both gravitate toward %s — what is your go-to piece right now?",
                        sharedStyles.isEmpty() ? "intentional style" : sharedStyles.get(0)),
                String.format("If we planned a relaxed weekend around %s, what would be your first stop?",
                        sharedLifestyle.isEmpty() ? "good coffee and music" : sharedLifestyle.get(0)),
                "Which Trust Ladder tier feels most exciting for you to unlock first?"
        );

        return new AiInsightResponse("mymatch-ai-engine", synergySummary, outfitVibe, icebreakers);
    }
}
