package com.mymatch.matching.repository;

import com.mymatch.matching.entity.TrustRelationshipEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TrustRelationshipRepository extends JpaRepository<TrustRelationshipEntity, String> {
    Optional<TrustRelationshipEntity> findByOwnerIdAndViewerId(String ownerId, String viewerId);
    List<TrustRelationshipEntity> findByOwnerId(String ownerId);
}
