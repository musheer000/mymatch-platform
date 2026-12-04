package com.mymatch.profile.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "user_profiles")
public class UserProfileEntity {

    @Id
    @Column(name = "user_id", length = 36, columnDefinition = "CHAR(36)", nullable = false, updatable = false)
    private String userId;

    @Column(name = "display_name", length = 80, nullable = false)
    private String displayName;

    @Column(name = "age", columnDefinition = "TINYINT UNSIGNED")
    private Integer age;

    @Column(name = "identity_type", length = 20)
    private String identityType;

    @Column(name = "country_code", length = 4)
    private String countryCode;

    @Column(name = "unique_member_id", length = 64, unique = true)
    private String uniqueMemberId;

    @Column(name = "full_story_json", columnDefinition = "JSON")
    private String fullStoryJson;

    @Column(name = "privacy_controls_json", columnDefinition = "JSON")
    private String privacyControlsJson;

    @Column(name = "standing_photo", columnDefinition = "LONGTEXT")
    private String standingPhoto;

    @Column(name = "favorite_photos_json", columnDefinition = "JSON")
    private String favoritePhotosJson;

    @Column(name = "terms_accepted", nullable = false)
    private boolean termsAccepted = false;

    @Column(name = "terms_accepted_at")
    private Instant termsAcceptedAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    @PreUpdate
    void touch() {
        updatedAt = Instant.now();
    }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }
    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }
    public String getIdentityType() { return identityType; }
    public void setIdentityType(String identityType) { this.identityType = identityType; }
    public String getCountryCode() { return countryCode; }
    public void setCountryCode(String countryCode) { this.countryCode = countryCode; }
    public String getUniqueMemberId() { return uniqueMemberId; }
    public void setUniqueMemberId(String uniqueMemberId) { this.uniqueMemberId = uniqueMemberId; }
    public String getFullStoryJson() { return fullStoryJson; }
    public void setFullStoryJson(String fullStoryJson) { this.fullStoryJson = fullStoryJson; }
    public String getPrivacyControlsJson() { return privacyControlsJson; }
    public void setPrivacyControlsJson(String privacyControlsJson) { this.privacyControlsJson = privacyControlsJson; }
    public String getStandingPhoto() { return standingPhoto; }
    public void setStandingPhoto(String standingPhoto) { this.standingPhoto = standingPhoto; }
    public String getFavoritePhotosJson() { return favoritePhotosJson; }
    public void setFavoritePhotosJson(String favoritePhotosJson) { this.favoritePhotosJson = favoritePhotosJson; }
    public boolean isTermsAccepted() { return termsAccepted; }
    public void setTermsAccepted(boolean termsAccepted) { this.termsAccepted = termsAccepted; }
    public Instant getTermsAcceptedAt() { return termsAcceptedAt; }
    public void setTermsAcceptedAt(Instant termsAcceptedAt) { this.termsAcceptedAt = termsAcceptedAt; }
}
