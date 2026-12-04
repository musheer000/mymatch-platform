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
}
