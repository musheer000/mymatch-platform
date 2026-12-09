package com.mymatch.social.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "posts_and_reels")
public class PostReelEntity {

    public enum MediaType { POST, REEL }

    @Id
    @Column(length = 36, columnDefinition = "CHAR(36)", nullable = false, updatable = false)
    private String id;

    @Column(name = "author_id", length = 36, columnDefinition = "CHAR(36)", nullable = false)
    private String authorId;

    @Enumerated(EnumType.STRING)
    @Column(name = "media_type", columnDefinition = "ENUM('POST', 'REEL')", nullable = false)
    private MediaType mediaType = MediaType.POST;

    @Column(name = "media_object_key", length = 255, nullable = false)
    private String mediaObjectKey;

    @Column(length = 1000)
    private String caption;

    @Column(name = "min_trust_level", columnDefinition = "TINYINT", nullable = false)
    private int minTrustLevel = 1;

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
    public MediaType getMediaType() { return mediaType; }
    public void setMediaType(MediaType mediaType) { this.mediaType = mediaType; }
    public String getMediaObjectKey() { return mediaObjectKey; }
    public void setMediaObjectKey(String mediaObjectKey) { this.mediaObjectKey = mediaObjectKey; }
    public String getCaption() { return caption; }
    public void setCaption(String caption) { this.caption = caption; }
    public int getMinTrustLevel() { return minTrustLevel; }
    public void setMinTrustLevel(int minTrustLevel) { this.minTrustLevel = minTrustLevel; }
    public Instant getCreatedAt() { return createdAt; }
}
