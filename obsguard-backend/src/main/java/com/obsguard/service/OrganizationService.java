package com.obsguard.service;

import com.obsguard.entity.*;
import com.obsguard.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OrganizationService {

    private final OrganizationRepository organizationRepository;
    private final OrgMemberRepository orgMemberRepository;
    private final UserRepository userRepository;
    private final CodigoEstadoRepository estadoRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final PlanRepository planRepository;

    @Transactional
    public Organization create(String name, String description, String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
        CodigoEstado activo = estadoRepository.findByCodigo("ACTIVO")
                .orElseThrow(() -> new IllegalStateException("Estado ACTIVO no encontrado"));

        Organization org = new Organization();
        org.setName(name);
        org.setDescription(description);
        org.setOwner(owner);
        org.setStatus(activo);
        organizationRepository.save(org);

        OrgMember ownerMember = new OrgMember();
        ownerMember.setOrganization(org);
        ownerMember.setUser(owner);
        ownerMember.setRole("ADMIN");
        orgMemberRepository.save(ownerMember);

        Plan free = planRepository.findById("FREE")
                .orElseThrow(() -> new IllegalStateException("Plan FREE no encontrado"));
        Subscription sub = new Subscription();
        sub.setOrganization(org);
        sub.setPlan(free);
        sub.setStatus("ACTIVE");
        sub.setBillingCycle("MONTHLY");
        sub.setCurrentPeriodStart(java.time.LocalDateTime.now());
        sub.setCurrentPeriodEnd(java.time.LocalDateTime.now().plusMonths(1));
        subscriptionRepository.save(sub);

        return org;
    }

    public Organization getById(Integer id) {
        return organizationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Organización no encontrada"));
    }

    public List<Organization> getByOwner(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
        return organizationRepository.findByOwnerId(user.getId());
    }

    public List<OrgMember> getMembers(Integer orgId) {
        return orgMemberRepository.findByOrganizationId(orgId);
    }

    @Transactional
    public OrgMember addMember(Integer orgId, String email, String role) {
        Organization org = getById(orgId);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado: " + email));

        if (orgMemberRepository.existsByOrganizationIdAndUserId(orgId, user.getId())) {
            throw new IllegalArgumentException("El usuario ya es miembro de esta organización");
        }

        OrgMember member = new OrgMember();
        member.setOrganization(org);
        member.setUser(user);
        member.setRole(role);
        return orgMemberRepository.save(member);
    }

    @Transactional
    public void removeMember(Integer orgId, Integer userId) {
        OrgMember member = orgMemberRepository.findByOrganizationIdAndUserId(orgId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Miembro no encontrado"));
        orgMemberRepository.delete(member);
    }

    @Transactional
    public OrgMember updateMemberRole(Integer orgId, Integer userId, String newRole) {
        OrgMember member = orgMemberRepository.findByOrganizationIdAndUserId(orgId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Miembro no encontrado"));
        member.setRole(newRole);
        return orgMemberRepository.save(member);
    }
}
