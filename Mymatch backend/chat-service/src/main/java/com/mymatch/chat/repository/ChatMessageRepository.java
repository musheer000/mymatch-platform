package com.mymatch.chat.repository;

import com.mymatch.chat.entity.ChatMessageEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessageEntity, String> {
    List<ChatMessageEntity> findTop50ByMatchIdOrderByCreatedAtAsc(String matchId);
}
