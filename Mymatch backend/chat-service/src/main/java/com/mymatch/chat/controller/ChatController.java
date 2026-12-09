package com.mymatch.chat.controller;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.mymatch.chat.entity.ChatMessageEntity;
import com.mymatch.chat.repository.ChatMessageRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/chat")
public class ChatController {

    private final ChatMessageRepository repository;

    public ChatController(ChatMessageRepository repository) {
        this.repository = repository;
    }

    @JsonIgnoreProperties(ignoreUnknown = false)
    public record SendMessageRequest(
            @NotBlank @Size(max = 2000) String body
    ) {}

    @GetMapping("/{matchId}")
    public ResponseEntity<List<ChatMessageEntity>> listMessages(@PathVariable String matchId) {
        return ResponseEntity.ok(repository.findTop50ByMatchIdOrderByCreatedAtAsc(matchId));
    }

    @PostMapping("/{matchId}")
    public ResponseEntity<ChatMessageEntity> sendMessage(
            Authentication auth,
            @PathVariable String matchId,
            @Valid @RequestBody SendMessageRequest request) {
        ChatMessageEntity msg = new ChatMessageEntity();
        msg.setMatchId(matchId);
        msg.setSenderId(auth.getName());
        msg.setBody(request.body().trim());
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(msg));
    }
}
