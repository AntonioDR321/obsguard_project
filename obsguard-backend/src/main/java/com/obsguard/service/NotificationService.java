package com.obsguard.service;

import com.obsguard.entity.Notification;
import com.obsguard.entity.User;
import com.obsguard.repository.NotificationRepository;
import com.obsguard.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @Transactional
    public Notification send(Integer userId, String type, String channel, String entityType, Integer entityId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        Notification notif = new Notification();
        notif.setUser(user);
        notif.setType(type);
        notif.setChannel(channel);
        notif.setRelatedEntityType(entityType);
        notif.setRelatedEntityId(entityId);
        notif.setStatus("SENT");
        notif.setSentAt(LocalDateTime.now());
        return notificationRepository.save(notif);
    }

    public List<Notification> getByUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
    }

    public List<Notification> getPending(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
        return notificationRepository.findByUserIdAndStatus(user.getId(), "PENDING");
    }
}
