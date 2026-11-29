package com.obsguard.repository;

import com.obsguard.entity.OrgMember;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface OrgMemberRepository extends JpaRepository<OrgMember, Integer> {
    List<OrgMember> findByOrganizationId(Integer orgId);
    Optional<OrgMember> findByOrganizationIdAndUserId(Integer orgId, Integer userId);
    boolean existsByOrganizationIdAndUserId(Integer orgId, Integer userId);
    List<OrgMember> findByUserId(Integer userId);
}
