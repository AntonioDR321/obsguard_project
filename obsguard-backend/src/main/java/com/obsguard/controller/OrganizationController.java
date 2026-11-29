package com.obsguard.controller;

import com.obsguard.entity.OrgMember;
import com.obsguard.entity.Organization;
import com.obsguard.service.OrganizationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/organizations")
@RequiredArgsConstructor
public class OrganizationController {

    private final OrganizationService organizationService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserDetails user
    ) {
        Organization org = organizationService.create(
                body.get("name"), body.get("description"), user.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(orgToMap(org));
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getMyOrgs(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(organizationService.getByOwner(user.getUsername())
                .stream().map(this::orgToMap).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(orgToMap(organizationService.getById(id)));
    }

    @GetMapping("/{id}/members")
    public ResponseEntity<List<Map<String, Object>>> getMembers(@PathVariable Integer id) {
        return ResponseEntity.ok(organizationService.getMembers(id).stream()
                .map(this::memberToMap).toList());
    }

    @PostMapping("/{id}/members")
    public ResponseEntity<Map<String, Object>> addMember(
            @PathVariable Integer id,
            @RequestBody Map<String, String> body
    ) {
        OrgMember member = organizationService.addMember(id, body.get("email"), body.get("role"));
        return ResponseEntity.status(HttpStatus.CREATED).body(memberToMap(member));
    }

    @PutMapping("/{orgId}/members/{userId}")
    public ResponseEntity<Map<String, Object>> updateRole(
            @PathVariable Integer orgId,
            @PathVariable Integer userId,
            @RequestBody Map<String, String> body
    ) {
        OrgMember member = organizationService.updateMemberRole(orgId, userId, body.get("role"));
        return ResponseEntity.ok(memberToMap(member));
    }

    @DeleteMapping("/{orgId}/members/{userId}")
    public ResponseEntity<Void> removeMember(@PathVariable Integer orgId, @PathVariable Integer userId) {
        organizationService.removeMember(orgId, userId);
        return ResponseEntity.noContent().build();
    }

    private Map<String, Object> orgToMap(Organization o) {
        return Map.of(
                "id", o.getId(), "name", o.getName(),
                "description", o.getDescription() != null ? o.getDescription() : "",
                "ownerId", o.getOwner().getId(),
                "status", o.getStatus().getCodigo(),
                "createdAt", o.getCreatedAt().toString());
    }

    private Map<String, Object> memberToMap(OrgMember m) {
        return Map.of(
                "id", m.getId(),
                "userId", m.getUser().getId(),
                "email", m.getUser().getEmail(),
                "role", m.getRole());
    }
}
