package com.mymatch.social.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "daily_plans_and_outfits")
public class DailyPlanEntity {

    @Id
    @Column(length = 36, columnDefinition = "CHAR(36)", nullable = false, updatable = false)
    private String id;

    @Column(name = "author_id", length = 36, columnDefinition = "CHAR(36)", nullable = false)
    private String authorId;

    @Column(name = "plan_date", nullable = false)
    private LocalDate planDate;

    @Column(name = "plan_summary", length = 500, nullable = false)
    private String planSummary;

    @Column(name = "outfit_tags", columnDefinition = "JSON")
    private String outfitTags;

    @Column(name = "outfit_object_key", length = 255)
    private String outfitObjectKey;

    @Column(name = "min_trust_level", columnDefinition = "TINYINT", nullable = false)
    private int minTrustLevel = 2;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void prePersist() {
        if (id == null) id = UUID.randomUUID().toString();
        createdAt = Instant.now();
    }

    public String getId() { return id; }
    public String getAuthorId() { return authorId; }
    public void setAuthorId(String authorId) { this.authorId = authorId; }
    public LocalDate getPlanDate() { return planDate; }
    public void setPlanDate(LocalDate planDate) { this.planDate = planDate; }
    public String getPlanSummary() { return planSummary; }
    public void setPlanSummary(String planSummary) { this.planSummary = planSummary; }
    public String getOutfitTags() { return outfitTags; }
    public void setOutfitTags(String outfitTags) { this.outfitTags = outfitTags; }
    public String getOutfitObjectKey() { return outfitObjectKey; }
    public void setOutfitObjectKey(String outfitObjectKey) { this.outfitObjectKey = outfitObjectKey; }
    public int getMinTrustLevel() { return minTrustLevel; }
    public void setMinTrustLevel(int minTrustLevel) { this.minTrustLevel = minTrustLevel; }
}
