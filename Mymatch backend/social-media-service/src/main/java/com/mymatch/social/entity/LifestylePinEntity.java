package com.mymatch.social.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "lifestyle_pins")
public class LifestylePinEntity {

    public enum PinType { IMAGE, VIDEO }

    @Id
    @Column(length = 36, columnDefinition = "CHAR(36)", nullable = false, updatable = false)
    private String id;

    @Column(name = "author_id", length = 36, columnDefinition = "CHAR(36)", nullable = false)
    private String authorId;

    @Enumerated(EnumType.STRING)
    @Column(name = "pin_type", columnDefinition = "ENUM('IMAGE', 'VIDEO')", nullable = false)
    private PinType pinType = PinType.IMAGE;

    @Column(name = "board_theme", length = 32, nullable = false)
    private String boardTheme = "plum";

    @Column(name = "board_category", length = 48, nullable = false)
    private String boardCategory = "Lifestyle";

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
        if (boardTheme == null || boardTheme.isBlank()) boardTheme = "plum";
        if (boardCategory == null || boardCategory.isBlank()) boardCategory = "Lifestyle";
        createdAt = Instant.now();
    }

    public String getId() { return id; }
    public String getAuthorId() { return authorId; }
    public void setAuthorId(String authorId) { this.authorId = authorId; }
    public PinType getPinType() { return pinType; }
    public void setPinType(PinType pinType) { this.pinType = pinType; }
    public String getBoardTheme() { return boardTheme; }
    public void setBoardTheme(String boardTheme) { this.boardTheme = boardTheme; }
    public String getBoardCategory() { return boardCategory; }
    public void setBoardCategory(String boardCategory) { this.boardCategory = boardCategory; }
    public String getMediaObjectKey() { return mediaObjectKey; }
    public void setMediaObjectKey(String mediaObjectKey) { this.mediaObjectKey = mediaObjectKey; }
    public String getCaption() { return caption; }
    public void setCaption(String caption) { this.caption = caption; }
    public int getMinTrustLevel() { return minTrustLevel; }
    public void setMinTrustLevel(int minTrustLevel) { this.minTrustLevel = minTrustLevel; }
    public Instant getCreatedAt() { return createdAt; }
}
