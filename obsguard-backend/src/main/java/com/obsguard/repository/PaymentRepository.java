package com.obsguard.repository;

import com.obsguard.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Integer> {
    List<Payment> findBySubscriptionIdOrderByPaidAtDesc(Integer subscriptionId);
    List<Payment> findBySubscriptionOrganizationIdOrderByPaidAtDesc(Integer orgId);
}
