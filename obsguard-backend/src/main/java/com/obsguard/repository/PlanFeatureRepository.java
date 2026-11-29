package com.obsguard.repository;

import com.obsguard.entity.PlanFeature;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PlanFeatureRepository extends JpaRepository<PlanFeature, Integer> {
    List<PlanFeature> findByPlanId(String planId);
}
