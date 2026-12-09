package com.mymatch.social.repository;

import com.mymatch.social.entity.DailyStoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;

public interface DailyStoryRepository extends JpaRepository<DailyStoryEntity, String> {
    List<DailyStoryEntity> findTop20ByExpiresAtAfterAndMinTrustLevelLessThanEqualOrderByCreatedAtDesc(
            Instant now, int maxTrustLevel);
}
