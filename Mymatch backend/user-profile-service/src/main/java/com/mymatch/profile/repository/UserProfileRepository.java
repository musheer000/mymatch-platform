package com.mymatch.profile.repository;

import com.mymatch.profile.entity.UserProfileEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserProfileRepository extends JpaRepository<UserProfileEntity, String> {
    List<UserProfileEntity> findTop20ByUserIdNotAndTermsAcceptedTrueOrderByUpdatedAtDesc(String userId);
}
