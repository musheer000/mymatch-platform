package com.mymatch.matching.repository;

import com.mymatch.matching.entity.MatchEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MatchRepository extends JpaRepository<MatchEntity, String> {
    Optional<MatchEntity> findByUserAIdAndUserBId(String userAId, String userBId);
    List<MatchEntity> findTop30ByUserAIdOrUserBIdOrderByOverallScoreDesc(String userAId, String userBId);
}
