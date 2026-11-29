package com.obsguard.service;

import com.obsguard.entity.*;
import com.obsguard.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class AnalysisService {

    private final AnalysisRepository analysisRepository;
    private final AnalysisStatusRepository statusRepository;
    private final FindingRepository findingRepository;
    private final RuleRepository ruleRepository;
    private final SuggestionRepository suggestionRepository;
    private final GithubRepoRepository repoRepository;
    private final UserRepository userRepository;
    private final SeverityLevelRepository severityLevelRepository;

    @Transactional
    public Analysis start(Integer repoId, String triggeredByEmail) {
        GithubRepo repo = repoRepository.findById(repoId)
                .orElseThrow(() -> new IllegalArgumentException("Repositorio no encontrado"));
        AnalysisStatus pending = statusRepository.findByCode("PENDING")
                .orElseThrow(() -> new IllegalStateException("Estado PENDING no encontrado"));

        User triggeredBy = null;
        if (triggeredByEmail != null) {
            triggeredBy = userRepository.findByEmail(triggeredByEmail).orElse(null);
        }

        Analysis analysis = new Analysis();
        analysis.setRepo(repo);
        analysis.setStatus(pending);
        analysis.setTriggeredBy(triggeredBy);
        analysisRepository.save(analysis);

        runAnalysisAsync(analysis.getId());

        return analysis;
    }

    @Async
    @Transactional
    public void runAnalysisAsync(Integer analysisId) {
        Analysis analysis = analysisRepository.findById(analysisId).orElse(null);
        if (analysis == null) return;

        AnalysisStatus running = statusRepository.findByCode("RUNNING").orElse(null);
        analysis.setStatus(running);
        analysisRepository.save(analysis);

        try {
            Thread.sleep(3000);

            List<Rule> activeRules = ruleRepository.findByActiveTrue();
            Random random = new Random();
            String[] sampleFiles = {
                "src/main/java/com/acme/service/PaymentService.java",
                "src/main/java/com/acme/controller/OrderController.java",
                "src/main/java/com/acme/service/AuthService.java",
                "src/main/java/com/acme/repository/UserRepository.java",
                "src/main/java/com/acme/handler/WebhookHandler.java"
            };

            for (Rule rule : activeRules) {
                if (random.nextDouble() < 0.4) {
                    List<Suggestion> suggestions = suggestionRepository.findByRuleId(rule.getId());
                    Finding finding = new Finding();
                    finding.setAnalysis(analysis);
                    finding.setRule(rule);
                    finding.setFilePath(sampleFiles[random.nextInt(sampleFiles.length)]);
                    finding.setLineNumber((short) (random.nextInt(200) + 10));
                    finding.setMessage(rule.getDescription());
                    if (!suggestions.isEmpty()) {
                        finding.setSuggestion(suggestions.get(0));
                    }
                    findingRepository.save(finding);
                }
            }

            short score = computeScore(analysis.getId());
            AnalysisStatus completed = statusRepository.findByCode("COMPLETED").orElse(null);
            analysis.setStatus(completed);
            analysis.setScore(score);
            analysis.setCompletedAt(LocalDateTime.now());
            analysisRepository.save(analysis);

        } catch (Exception e) {
            AnalysisStatus failed = statusRepository.findByCode("FAILED").orElse(null);
            analysis.setStatus(failed);
            analysis.setCompletedAt(LocalDateTime.now());
            analysisRepository.save(analysis);
        }
    }

    public short computeScore(Integer analysisId) {
        long criticals = findingRepository.countByAnalysisIdAndRuleSeverityCode(analysisId, "CRITICAL");
        long warnings = findingRepository.countByAnalysisIdAndRuleSeverityCode(analysisId, "WARNING");
        long infos = findingRepository.countByAnalysisIdAndRuleSeverityCode(analysisId, "INFO");
        int raw = (int) (100 - criticals * 10 - warnings * 3 - infos * 1);
        return (short) Math.max(0, raw);
    }

    public Analysis getById(Integer id) {
        return analysisRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Análisis no encontrado"));
    }

    public List<Analysis> getByRepo(Integer repoId) {
        return analysisRepository.findByRepoIdOrderByStartedAtDesc(repoId);
    }

    public List<Analysis> getByOrg(Integer orgId) {
        return analysisRepository.findByRepoOrganizationIdOrderByStartedAtDesc(orgId);
    }

    public List<Finding> getFindings(Integer analysisId) {
        return findingRepository.findByAnalysisId(analysisId);
    }
}
