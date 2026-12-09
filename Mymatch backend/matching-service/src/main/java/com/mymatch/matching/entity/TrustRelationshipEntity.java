package com.mymatch.matching.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "trust_ladder_relationships")
public class TrustRelationshipEntity {

    @Id
    @Column(length = 36, columnDefinition = "CHAR(36)", nullable = false, updatable = false)
    private String id;

    @Column(name = "owner_id", length = 36, columnDefinition = "CHAR(36)", nullable = false)
    private String ownerId;

    @Column(name = "viewer_id", length = 36, columnDefinition = "CHAR(36)", nullable = false)
    private String viewerId;

    @Column(name = "trust_level", columnDefinition = "TINYINT", nullable = false)
    private int trustLevel = 1;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    @PreUpdate
    void touch() {
        if (id == null) id = UUID.randomUUID().toString();
        updatedAt = Instant.now();
    }

    public String getId() { return id; }
    public String getOwnerId() { return ownerId; }
    public void setOwnerId(String ownerId) { this.ownerId = ownerId; }
    public String getViewerId() { return viewerId; }
    public void setViewerId(String viewerId) { this.viewerId = viewerId; }
    public int getTrustLevel() { return trustLevel; }
    public void setTrustLevel(int trustLevel) { this.trustLevel = trustLevel; }
}
