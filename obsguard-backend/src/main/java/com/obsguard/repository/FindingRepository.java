package com.obsguard.repository;

import com.obsguard.entity.Finding;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FindingRepository extends JpaRepository<Finding, Integer> {
    List<Finding> findByAnalysisId(Integer analysisId);
    long countByAnalysisIdAndRuleSeverityCode(Integer analysisId, String severityCode);
}
