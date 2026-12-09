package com.mymatch.social.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "daily_stories")
public class DailyStoryEntity {

    @Id
    @Column(length = 36, columnDefinition = "CHAR(36)", nullable = false, updatable = false)
    private String id;

    @Column(name = "author_id", length = 36, columnDefinition = "CHAR(36)", nullable = false)
    private String authorId;

    @Column(name = "media_object_key", length = 255, nullable = false)
    private String mediaObjectKey;

    @Column(name = "min_trust_level", columnDefinition = "TINYINT", nullable = false)
    private int minTrustLevel = 3;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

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
    public String getMediaObjectKey() { return mediaObjectKey; }
    public void setMediaObjectKey(String mediaObjectKey) { this.mediaObjectKey = mediaObjectKey; }
    public int getMinTrustLevel() { return minTrustLevel; }
    public void setMinTrustLevel(int minTrustLevel) { this.minTrustLevel = minTrustLevel; }
    public Instant getExpiresAt() { return expiresAt; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
}
