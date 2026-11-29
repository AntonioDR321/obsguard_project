package com.obsguard.service;

import com.obsguard.entity.*;
import com.obsguard.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InvitationService {

    private final InvitationRepository invitationRepository;
    private final OrganizationRepository orgRepository;
    private final UserRepository userRepository;
    private final OrgMemberRepository orgMemberRepository;

    @Transactional
    public Invitation create(Integer orgId, String email, String role, String invitedByEmail) {
        Organization org = orgRepository.findById(orgId)
                .orElseThrow(() -> new IllegalArgumentException("Organización no encontrada"));
        User inviter = userRepository.findByEmail(invitedByEmail)
                .orElseThrow(() -> new IllegalArgumentException("Invitador no encontrado"));

        Invitation inv = new Invitation();
        inv.setOrganization(org);
        inv.setEmail(email);
        inv.setRole(role);
        inv.setInvitedBy(inviter);
        inv.setToken(UUID.randomUUID().toString());
        inv.setStatus("PENDING");
        inv.setExpiresAt(LocalDateTime.now().plusDays(7));
        return invitationRepository.save(inv);
    }

    @Transactional
    public OrgMember accept(String token) {
        Invitation inv = invitationRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Invitación no encontrada"));

        if (!"PENDING".equals(inv.getStatus())) {
            throw new IllegalArgumentException("La invitación ya fue " + inv.getStatus().toLowerCase());
        }
        if (inv.getExpiresAt().isBefore(LocalDateTime.now())) {
            inv.setStatus("EXPIRED");
            invitationRepository.save(inv);
            throw new IllegalArgumentException("La invitación ha expirado");
        }

        User user = userRepository.findByEmail(inv.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Registra una cuenta primero con el email " + inv.getEmail()));

        OrgMember member = new OrgMember();
        member.setOrganization(inv.getOrganization());
        member.setUser(user);
        member.setRole(inv.getRole());
        orgMemberRepository.save(member);

        inv.setStatus("ACCEPTED");
        invitationRepository.save(inv);
        return member;
    }

    public List<Invitation> getPending(Integer orgId) {
        return invitationRepository.findByOrganizationIdAndStatus(orgId, "PENDING");
    }

    @Transactional
    public void revoke(Integer invitationId) {
        Invitation inv = invitationRepository.findById(invitationId)
                .orElseThrow(() -> new IllegalArgumentException("Invitación no encontrada"));
        inv.setStatus("REVOKED");
        invitationRepository.save(inv);
    }
}
