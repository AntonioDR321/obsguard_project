package com.obsguard.repository;

import com.obsguard.entity.SeverityLevel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface SeverityLevelRepository extends JpaRepository<SeverityLevel, Integer> {
    Optional<SeverityLevel> findByCode(String code);
}
