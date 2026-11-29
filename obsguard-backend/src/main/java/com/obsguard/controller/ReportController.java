package com.obsguard.controller;

import com.obsguard.entity.Report;
import com.obsguard.service.ReportService;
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
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> generate(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal UserDetails user
    ) {
        Report report = reportService.generate(
                (Integer) body.get("analysisId"),
                (String) body.get("format"),
                user.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(reportToMap(report));
    }

    @GetMapping("/analysis/{analysisId}")
    public ResponseEntity<List<Map<String, Object>>> getByAnalysis(@PathVariable Integer analysisId) {
        return ResponseEntity.ok(reportService.getByAnalysis(analysisId).stream()
                .map(this::reportToMap).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(reportToMap(reportService.getById(id)));
    }

    private Map<String, Object> reportToMap(Report r) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", r.getId());
        m.put("analysisId", r.getAnalysis().getId());
        m.put("format", r.getFormat());
        m.put("filePath", r.getFilePath());
        m.put("generatedAt", r.getGeneratedAt().toString());
        return m;
    }
}
