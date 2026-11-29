package com.obsguard.repository;

import com.obsguard.entity.WebhookConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface WebhookConfigRepository extends JpaRepository<WebhookConfig, Integer> {
    Optional<WebhookConfig> findByRepoId(Integer repoId);
}
