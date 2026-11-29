package com.obsguard.repository;

import com.obsguard.entity.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReportRepository extends JpaRepository<Report, Integer> {
    List<Report> findByAnalysisId(Integer analysisId);
}
