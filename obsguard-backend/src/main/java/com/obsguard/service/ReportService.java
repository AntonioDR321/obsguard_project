package com.obsguard.service;

import com.obsguard.entity.*;
import com.obsguard.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final ReportRepository reportRepository;
    private final AnalysisRepository analysisRepository;
    private final FindingRepository findingRepository;
    private final UserRepository userRepository;

    @Transactional
    public Report generate(Integer analysisId, String format, String userEmail) {
        Analysis analysis = analysisRepository.findById(analysisId)
                .orElseThrow(() -> new IllegalArgumentException("Análisis no encontrado"));
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        String filePath = "/reports/analysis-" + analysisId + "." + format.toLowerCase();

        Report report = new Report();
        report.setAnalysis(analysis);
        report.setFormat(format);
        report.setFilePath(filePath);
        report.setGeneratedBy(user);
        return reportRepository.save(report);
    }

    public List<Report> getByAnalysis(Integer analysisId) {
        return reportRepository.findByAnalysisId(analysisId);
    }

    public Report getById(Integer id) {
        return reportRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Reporte no encontrado"));
    }
}
