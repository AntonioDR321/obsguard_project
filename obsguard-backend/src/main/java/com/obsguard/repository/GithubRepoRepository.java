package com.obsguard.repository;

import com.obsguard.entity.GithubRepo;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface GithubRepoRepository extends JpaRepository<GithubRepo, Integer> {
    List<GithubRepo> findByOrganizationId(Integer orgId);
    Optional<GithubRepo> findByGithubRepoId(Integer githubRepoId);
    long countByOrganizationId(Integer orgId);
}
