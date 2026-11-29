package com.obsguard.controller;

import com.obsguard.entity.Analysis;
import com.obsguard.entity.Finding;
import com.obsguard.service.AnalysisService;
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
@RequestMapping("/api/analyses")
@RequiredArgsConstructor
public class AnalysisController {

    private final AnalysisService analysisService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> start(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal UserDetails user
    ) {
        Integer repoId = (Integer) body.get("repoId");
        Analysis analysis = analysisService.start(repoId, user.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(analysisToMap(analysis));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(analysisToMap(analysisService.getById(id)));
    }

    @GetMapping("/repo/{repoId}")
    public ResponseEntity<List<Map<String, Object>>> getByRepo(@PathVariable Integer repoId) {
        return ResponseEntity.ok(analysisService.getByRepo(repoId).stream()
                .map(this::analysisToMap).toList());
    }

    @GetMapping("/org/{orgId}")
    public ResponseEntity<List<Map<String, Object>>> getByOrg(@PathVariable Integer orgId) {
        return ResponseEntity.ok(analysisService.getByOrg(orgId).stream()
                .map(this::analysisToMap).toList());
    }

    @GetMapping("/{id}/findings")
    public ResponseEntity<List<Map<String, Object>>> getFindings(@PathVariable Integer id) {
        return ResponseEntity.ok(analysisService.getFindings(id).stream()
                .map(this::findingToMap).toList());
    }

    private Map<String, Object> analysisToMap(Analysis a) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", a.getId());
        map.put("repoId", a.getRepo().getId());
        map.put("repoName", a.getRepo().getFullName());
        map.put("status", a.getStatus().getCode());
        map.put("score", a.getScore());
        map.put("startedAt", a.getStartedAt().toString());
        map.put("completedAt", a.getCompletedAt() != null ? a.getCompletedAt().toString() : null);
        return map;
    }

    private Map<String, Object> findingToMap(Finding f) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", f.getId());
        map.put("ruleId", f.getRule().getId());
        map.put("ruleName", f.getRule().getName());
        map.put("severity", f.getRule().getSeverity().getCode());
        map.put("filePath", f.getFilePath());
        map.put("lineNumber", f.getLineNumber());
        map.put("message", f.getMessage());
        map.put("suggestion", f.getSuggestion() != null ? f.getSuggestion().getMessage() : null);
        return map;
    }
}
