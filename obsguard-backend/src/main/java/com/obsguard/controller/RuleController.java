package com.obsguard.controller;

import com.obsguard.entity.Rule;
import com.obsguard.entity.Suggestion;
import com.obsguard.repository.RuleRepository;
import com.obsguard.repository.SuggestionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rules")
@RequiredArgsConstructor
public class RuleController {

    private final RuleRepository ruleRepository;
    private final SuggestionRepository suggestionRepository;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getActiveRules() {
        return ResponseEntity.ok(ruleRepository.findByActiveTrue().stream().map(r -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", r.getId());
            m.put("name", r.getName());
            m.put("description", r.getDescription());
            m.put("severity", r.getSeverity().getCode());
            m.put("category", r.getCategory().getName());
            return m;
        }).toList());
    }

    @GetMapping("/{id}/suggestions")
    public ResponseEntity<List<Map<String, Object>>> getSuggestions(@PathVariable String id) {
        return ResponseEntity.ok(suggestionRepository.findByRuleId(id).stream().map(s -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", s.getId());
            m.put("message", s.getMessage());
            return m;
        }).toList());
    }
}
