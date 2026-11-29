package com.obsguard.repository;

import com.obsguard.entity.AnalysisStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AnalysisStatusRepository extends JpaRepository<AnalysisStatus, Integer> {
    Optional<AnalysisStatus> findByCode(String code);
}
