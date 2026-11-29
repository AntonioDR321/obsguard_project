package com.obsguard.controller;

import com.obsguard.entity.AuditLog;
import com.obsguard.service.AuditService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/audit")
@RequiredArgsConstructor
public class AuditController {

    private final AuditService auditService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Page<AuditLog> result = auditService.getAll(PageRequest.of(page, size));
        return ResponseEntity.ok(pageToMap(result));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<Map<String, Object>> getByUser(
            @PathVariable Integer userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Page<AuditLog> result = auditService.getByUser(userId, PageRequest.of(page, size));
        return ResponseEntity.ok(pageToMap(result));
    }

    private Map<String, Object> pageToMap(Page<AuditLog> p) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("content", p.getContent().stream().map(a -> {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("id", a.getId());
            entry.put("userId", a.getUser() != null ? a.getUser().getId() : null);
            entry.put("action", a.getAction());
            entry.put("entityType", a.getEntityType());
            entry.put("entityId", a.getEntityId());
            entry.put("ipAddress", a.getIpAddress());
            entry.put("createdAt", a.getCreatedAt().toString());
            return entry;
        }).toList());
        m.put("totalElements", p.getTotalElements());
        m.put("totalPages", p.getTotalPages());
        m.put("currentPage", p.getNumber());
        return m;
    }
}
