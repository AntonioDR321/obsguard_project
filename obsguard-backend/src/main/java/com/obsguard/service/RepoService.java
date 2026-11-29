package com.obsguard.service;

import com.obsguard.entity.*;
import com.obsguard.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RepoService {

    private final GithubRepoRepository repoRepository;
    private final OrganizationRepository orgRepository;
    private final CodigoEstadoRepository estadoRepository;
    private final WebhookConfigRepository webhookConfigRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final PlanRepository planRepository;

    @Transactional
    public GithubRepo connect(Integer orgId, Integer githubRepoId, String name, String fullName, String branch) {
        Organization org = orgRepository.findById(orgId)
                .orElseThrow(() -> new IllegalArgumentException("Organización no encontrada"));

        Subscription sub = subscriptionRepository.findByOrganizationId(orgId).orElse(null);
        if (sub != null && sub.getPlan().getMaxRepositories() != null) {
            long current = repoRepository.countByOrganizationId(orgId);
            if (current >= sub.getPlan().getMaxRepositories()) {
                throw new IllegalArgumentException("Límite de repositorios alcanzado para el plan " + sub.getPlan().getName());
            }
        }

        CodigoEstado activo = estadoRepository.findByCodigo("ACTIVO")
                .orElseThrow(() -> new IllegalStateException("Estado ACTIVO no encontrado"));

        GithubRepo repo = new GithubRepo();
        repo.setGithubRepoId(githubRepoId);
        repo.setName(name);
        repo.setFullName(fullName);
        repo.setOrganization(org);
        repo.setBranch(branch != null ? branch : "main");
        repo.setStatus(activo);
        repoRepository.save(repo);

        WebhookConfig wh = new WebhookConfig();
        wh.setRepo(repo);
        wh.setSecretHash(UUID.randomUUID().toString());
        wh.setActive(true);
        webhookConfigRepository.save(wh);

        return repo;
    }

    public List<GithubRepo> getByOrg(Integer orgId) {
        return repoRepository.findByOrganizationId(orgId);
    }

    public GithubRepo getById(Integer id) {
        return repoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Repositorio no encontrado"));
    }

    @Transactional
    public void disconnect(Integer repoId) {
        GithubRepo repo = getById(repoId);
        CodigoEstado inactivo = estadoRepository.findByCodigo("INACTIVO")
                .orElseThrow(() -> new IllegalStateException("Estado INACTIVO no encontrado"));
        repo.setStatus(inactivo);
        repoRepository.save(repo);
    }
}
