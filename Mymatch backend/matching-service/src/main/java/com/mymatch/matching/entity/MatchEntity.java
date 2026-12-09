package com.mymatch.matching.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "matches")
public class MatchEntity {

    public enum Status { PENDING, MATCHED, BLOCKED }

    @Id
    @Column(length = 36, columnDefinition = "CHAR(36)", nullable = false, updatable = false)
    private String id;

    @Column(name = "user_a_id", length = 36, columnDefinition = "CHAR(36)", nullable = false)
    private String userAId;

    @Column(name = "user_b_id", length = 36, columnDefinition = "CHAR(36)", nullable = false)
    private String userBId;

    @Column(name = "overall_score", precision = 5, scale = 2, nullable = false)
    private BigDecimal overallScore;

    @Column(name = "fashion_score", precision = 5, scale = 2, nullable = false)
    private BigDecimal fashionScore;

    @Column(name = "lifestyle_score", precision = 5, scale = 2, nullable = false)
    private BigDecimal lifestyleScore;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "ENUM('PENDING', 'MATCHED', 'BLOCKED')", nullable = false)
    private Status status = Status.PENDING;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void prePersist() {
        if (id == null) id = UUID.randomUUID().toString();
        createdAt = Instant.now();
    }

    public String getId() { return id; }
    public String getUserAId() { return userAId; }
    public void setUserAId(String userAId) { this.userAId = userAId; }
    public String getUserBId() { return userBId; }
    public void setUserBId(String userBId) { this.userBId = userBId; }
    public BigDecimal getOverallScore() { return overallScore; }
    public void setOverallScore(BigDecimal overallScore) { this.overallScore = overallScore; }
    public BigDecimal getFashionScore() { return fashionScore; }
    public void setFashionScore(BigDecimal fashionScore) { this.fashionScore = fashionScore; }
    public BigDecimal getLifestyleScore() { return lifestyleScore; }
    public void setLifestyleScore(BigDecimal lifestyleScore) { this.lifestyleScore = lifestyleScore; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
}
