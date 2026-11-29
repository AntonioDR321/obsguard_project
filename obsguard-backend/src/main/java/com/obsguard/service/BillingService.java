package com.obsguard.service;

import com.obsguard.entity.*;
import com.obsguard.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BillingService {

    private final PlanRepository planRepository;
    private final PlanFeatureRepository planFeatureRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final PaymentRepository paymentRepository;

    public List<Plan> getActivePlans() {
        return planRepository.findByActiveTrue();
    }

    public List<PlanFeature> getPlanFeatures(String planId) {
        return planFeatureRepository.findByPlanId(planId);
    }

    public Subscription getSubscription(Integer orgId) {
        return subscriptionRepository.findByOrganizationId(orgId)
                .orElseThrow(() -> new IllegalArgumentException("Suscripción no encontrada"));
    }

    @Transactional
    public Subscription changePlan(Integer orgId, String newPlanId) {
        Subscription sub = getSubscription(orgId);
        Plan newPlan = planRepository.findById(newPlanId)
                .orElseThrow(() -> new IllegalArgumentException("Plan no encontrado: " + newPlanId));

        sub.setPlan(newPlan);
        sub.setCurrentPeriodStart(LocalDateTime.now());
        sub.setCurrentPeriodEnd(LocalDateTime.now().plusMonths(
                "YEARLY".equals(sub.getBillingCycle()) ? 12 : 1));
        return subscriptionRepository.save(sub);
    }

    @Transactional
    public Subscription changeBillingCycle(Integer orgId, String cycle) {
        Subscription sub = getSubscription(orgId);
        sub.setBillingCycle(cycle);
        return subscriptionRepository.save(sub);
    }

    public List<Payment> getPaymentHistory(Integer orgId) {
        return paymentRepository.findBySubscriptionOrganizationIdOrderByPaidAtDesc(orgId);
    }
}
