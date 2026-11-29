package com.obsguard.repository;

import com.obsguard.entity.Organization;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrganizationRepository extends JpaRepository<Organization, Integer> {
    List<Organization> findByOwnerId(Integer ownerId);
}
