package com.obsguard.repository;

import com.obsguard.entity.Rule;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RuleRepository extends JpaRepository<Rule, String> {
    List<Rule> findByActiveTrue();
}
