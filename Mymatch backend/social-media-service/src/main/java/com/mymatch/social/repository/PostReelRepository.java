package com.mymatch.social.repository;

import com.mymatch.social.entity.PostReelEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PostReelRepository extends JpaRepository<PostReelEntity, String> {
    List<PostReelEntity> findTop20ByAuthorIdOrderByCreatedAtDesc(String authorId);
    List<PostReelEntity> findTop30ByMinTrustLevelLessThanEqualOrderByCreatedAtDesc(int maxTrustLevel);
}
