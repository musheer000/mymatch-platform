package com.mymatch.social.repository;

import com.mymatch.social.entity.DailyPlanEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyPlanRepository extends JpaRepository<DailyPlanEntity, String> {
    Optional<DailyPlanEntity> findByAuthorIdAndPlanDate(String authorId, LocalDate planDate);
    List<DailyPlanEntity> findTop20ByAuthorIdOrderByPlanDateDesc(String authorId);
}
