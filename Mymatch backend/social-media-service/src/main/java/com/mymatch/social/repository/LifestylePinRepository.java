package com.mymatch.social.repository;

import com.mymatch.social.entity.LifestylePinEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LifestylePinRepository extends JpaRepository<LifestylePinEntity, String> {
    List<LifestylePinEntity> findTop30ByAuthorIdOrderByCreatedAtDesc(String authorId);
    List<LifestylePinEntity> findTop30ByMinTrustLevelLessThanEqualOrderByCreatedAtDesc(int maxTrustLevel);
}
