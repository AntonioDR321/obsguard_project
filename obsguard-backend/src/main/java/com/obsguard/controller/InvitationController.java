package com.obsguard.controller;

import com.obsguard.entity.Invitation;
import com.obsguard.service.InvitationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/invitations")
@RequiredArgsConstructor
public class InvitationController {

    private final InvitationService invitationService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal UserDetails user
    ) {
        Invitation inv = invitationService.create(
                (Integer) body.get("organizationId"),
                (String) body.get("email"),
                (String) body.get("role"),
                user.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(invToMap(inv));
    }

    @PostMapping("/{token}/accept")
    public ResponseEntity<Map<String, String>> accept(@PathVariable String token) {
        invitationService.accept(token);
        return ResponseEntity.ok(Map.of("message", "Invitación aceptada"));
    }

    @GetMapping("/org/{orgId}/pending")
    public ResponseEntity<List<Map<String, Object>>> getPending(@PathVariable Integer orgId) {
        return ResponseEntity.ok(invitationService.getPending(orgId).stream()
                .map(this::invToMap).toList());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> revoke(@PathVariable Integer id) {
        invitationService.revoke(id);
        return ResponseEntity.noContent().build();
    }

    private Map<String, Object> invToMap(Invitation i) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", i.getId());
        m.put("organizationId", i.getOrganization().getId());
        m.put("email", i.getEmail());
        m.put("role", i.getRole());
        m.put("token", i.getToken());
        m.put("status", i.getStatus());
        m.put("expiresAt", i.getExpiresAt().toString());
        m.put("createdAt", i.getCreatedAt().toString());
        return m;
    }
}
