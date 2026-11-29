package com.obsguard.repository;

import com.obsguard.entity.Analysis;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AnalysisRepository extends JpaRepository<Analysis, Integer> {
    List<Analysis> findByRepoIdOrderByStartedAtDesc(Integer repoId);
    List<Analysis> findByRepoOrganizationIdOrderByStartedAtDesc(Integer orgId);
}
