package com.obsguard.controller;

import com.obsguard.entity.*;
import com.obsguard.service.BillingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/billing")
@RequiredArgsConstructor
public class BillingController {

    private final BillingService billingService;

    @GetMapping("/plans")
    public ResponseEntity<List<Map<String, Object>>> getPlans() {
        return ResponseEntity.ok(billingService.getActivePlans().stream().map(p -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", p.getId());
            m.put("name", p.getName());
            m.put("price", p.getPrice());
            m.put("billingFrequency", p.getBillingFrequency());
            m.put("maxRepositories", p.getMaxRepositories());
            m.put("maxMembers", p.getMaxMembers());
            m.put("features", billingService.getPlanFeatures(p.getId()).stream()
                    .map(f -> Map.of("name", f.getFeatureName(), "description",
                            f.getDescription() != null ? f.getDescription() : "")).toList());
            return m;
        }).toList());
    }

    @GetMapping("/organizations/{orgId}/subscription")
    public ResponseEntity<Map<String, Object>> getSubscription(@PathVariable Integer orgId) {
        Subscription sub = billingService.getSubscription(orgId);
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", sub.getId());
        m.put("planId", sub.getPlan().getId());
        m.put("planName", sub.getPlan().getName());
        m.put("status", sub.getStatus());
        m.put("billingCycle", sub.getBillingCycle());
        m.put("currentPeriodStart", sub.getCurrentPeriodStart().toString());
        m.put("currentPeriodEnd", sub.getCurrentPeriodEnd().toString());
        return ResponseEntity.ok(m);
    }

    @PutMapping("/organizations/{orgId}/subscription/plan")
    public ResponseEntity<Map<String, String>> changePlan(
            @PathVariable Integer orgId,
            @RequestBody Map<String, String> body
    ) {
        billingService.changePlan(orgId, body.get("planId"));
        return ResponseEntity.ok(Map.of("message", "Plan actualizado"));
    }

    @PutMapping("/organizations/{orgId}/subscription/cycle")
    public ResponseEntity<Map<String, String>> changeCycle(
            @PathVariable Integer orgId,
            @RequestBody Map<String, String> body
    ) {
        billingService.changeBillingCycle(orgId, body.get("billingCycle"));
        return ResponseEntity.ok(Map.of("message", "Ciclo de facturación actualizado"));
    }

    @GetMapping("/organizations/{orgId}/payments")
    public ResponseEntity<List<Map<String, Object>>> getPayments(@PathVariable Integer orgId) {
        return ResponseEntity.ok(billingService.getPaymentHistory(orgId).stream().map(p -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", p.getId());
            m.put("amount", p.getAmount());
            m.put("currency", p.getCurrency());
            m.put("status", p.getStatus());
            m.put("paymentMethod", p.getPaymentMethod());
            m.put("paidAt", p.getPaidAt().toString());
            return m;
        }).toList());
    }
}
