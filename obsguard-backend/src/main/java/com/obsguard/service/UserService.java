package com.obsguard.service;

import com.obsguard.dto.UpdateProfileRequest;
import com.obsguard.dto.UserProfileDto;
import com.obsguard.entity.User;
import com.obsguard.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public UserProfileDto getProfile(String email) {
        User user = findByEmail(email);
        return toDto(user);
    }

    @Transactional
    public UserProfileDto updateProfile(String currentEmail, UpdateProfileRequest request) {
        User user = findByEmail(currentEmail);

        if (!user.getEmail().equals(request.getEmail())
                && userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("El email ya está en uso por otro usuario");
        }

        user.setEmail(request.getEmail());
        userRepository.save(user);
        return toDto(user);
    }

    private User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
    }

    private UserProfileDto toDto(User user) {
        return new UserProfileDto(
                user.getId(),
                user.getEmail(),
                user.getGithubTokenEncrypted() != null,
                user.getStatus().getCodigo(),
                user.getCreatedAt()
        );
    }
}
