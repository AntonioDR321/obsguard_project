package com.obsguard.controller;

import com.obsguard.entity.GithubRepo;
import com.obsguard.service.RepoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/organizations/{orgId}/repos")
@RequiredArgsConstructor
public class RepoController {

    private final RepoService repoService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> connect(
            @PathVariable Integer orgId,
            @RequestBody Map<String, Object> body
    ) {
        GithubRepo repo = repoService.connect(
                orgId,
                (Integer) body.get("githubRepoId"),
                (String) body.get("name"),
                (String) body.get("fullName"),
                (String) body.get("branch"));
        return ResponseEntity.status(HttpStatus.CREATED).body(repoToMap(repo));
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> list(@PathVariable Integer orgId) {
        return ResponseEntity.ok(repoService.getByOrg(orgId).stream()
                .map(this::repoToMap).toList());
    }

    @DeleteMapping("/{repoId}")
    public ResponseEntity<Void> disconnect(@PathVariable Integer orgId, @PathVariable Integer repoId) {
        repoService.disconnect(repoId);
        return ResponseEntity.noContent().build();
    }

    private Map<String, Object> repoToMap(GithubRepo r) {
        return Map.of(
                "id", r.getId(),
                "githubRepoId", r.getGithubRepoId(),
                "name", r.getName(),
                "fullName", r.getFullName(),
                "branch", r.getBranch(),
                "status", r.getStatus().getCodigo());
    }
}
