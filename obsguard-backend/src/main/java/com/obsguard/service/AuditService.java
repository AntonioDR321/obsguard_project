package com.obsguard.service;

import com.obsguard.entity.AuditLog;
import com.obsguard.entity.User;
import com.obsguard.repository.AuditLogRepository;
import com.obsguard.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    @Transactional
    public void log(String email, String action, String entityType, Integer entityId, String metadata, String ipAddress) {
        User user = email != null ? userRepository.findByEmail(email).orElse(null) : null;
        AuditLog entry = new AuditLog();
        entry.setUser(user);
        entry.setAction(action);
        entry.setEntityType(entityType);
        entry.setEntityId(entityId);
        entry.setMetadata(metadata);
        entry.setIpAddress(ipAddress);
        auditLogRepository.save(entry);
    }

    public Page<AuditLog> getAll(Pageable pageable) {
        return auditLogRepository.findAllByOrderByCreatedAtDesc(pageable);
    }

    public Page<AuditLog> getByUser(Integer userId, Pageable pageable) {
        return auditLogRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
    }
}
