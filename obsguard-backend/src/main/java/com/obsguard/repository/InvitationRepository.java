package com.obsguard.repository;

import com.obsguard.entity.Invitation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface InvitationRepository extends JpaRepository<Invitation, Integer> {
    Optional<Invitation> findByToken(String token);
    List<Invitation> findByOrganizationIdAndStatus(Integer orgId, String status);
    List<Invitation> findByEmailAndStatus(String email, String status);
}
