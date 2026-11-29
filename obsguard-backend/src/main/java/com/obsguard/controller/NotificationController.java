package com.obsguard.controller;

import com.obsguard.entity.Notification;
import com.obsguard.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAll(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(notificationService.getByUser(user.getUsername()).stream()
                .map(this::toMap).toList());
    }

    @GetMapping("/pending")
    public ResponseEntity<List<Map<String, Object>>> getPending(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(notificationService.getPending(user.getUsername()).stream()
                .map(this::toMap).toList());
    }

    private Map<String, Object> toMap(Notification n) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", n.getId());
        m.put("type", n.getType());
        m.put("channel", n.getChannel());
        m.put("relatedEntityType", n.getRelatedEntityType());
        m.put("relatedEntityId", n.getRelatedEntityId());
        m.put("status", n.getStatus());
        m.put("sentAt", n.getSentAt() != null ? n.getSentAt().toString() : null);
        m.put("createdAt", n.getCreatedAt().toString());
        return m;
    }
}
