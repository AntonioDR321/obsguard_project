package com.obsguard.service;

import com.obsguard.dto.AuthResponse;
import com.obsguard.dto.LoginRequest;
import com.obsguard.dto.RegisterRequest;
import com.obsguard.entity.CodigoEstado;
import com.obsguard.entity.RefreshToken;
import com.obsguard.entity.User;
import com.obsguard.repository.CodigoEstadoRepository;
import com.obsguard.repository.RefreshTokenRepository;
import com.obsguard.repository.UserRepository;
import com.obsguard.security.JwtService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HexFormat;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final CodigoEstadoRepository estadoRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(RegisterRequest request, HttpServletResponse response) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("El email ya está registrado");
        }

        CodigoEstado activo = estadoRepository.findByCodigo("ACTIVO")
                .orElseThrow(() -> new IllegalStateException("Estado ACTIVO no encontrado en catálogo"));

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setStatus(activo);
        userRepository.save(user);

        return generateTokens(user.getEmail(), response);
    }

    @Transactional
    public AuthResponse login(LoginRequest request, HttpServletResponse response) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
            );
        } catch (BadCredentialsException e) {
            throw new BadCredentialsException("Email o contraseña incorrectos");
        }

        return generateTokens(request.getEmail(), response);
    }

    @Transactional
    public void logout(String email, HttpServletResponse response) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        refreshTokenRepository.revokeAllByUserId(user.getId());

        Cookie cookie = new Cookie("refresh_token", "");
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/api/auth");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
    }

    @Transactional
    public AuthResponse refresh(String refreshTokenValue, HttpServletResponse response) {
        if (refreshTokenValue == null || !jwtService.isValid(refreshTokenValue)) {
            throw new BadCredentialsException("Refresh token inválido o expirado");
        }

        String hash = hashToken(refreshTokenValue);
        RefreshToken stored = refreshTokenRepository.findByTokenHash(hash)
                .orElseThrow(() -> new BadCredentialsException("Refresh token no reconocido"));

        if (stored.isRevoked() || stored.isExpired()) {
            throw new BadCredentialsException("Refresh token revocado o expirado");
        }

        stored.setRevoked(true);
        refreshTokenRepository.save(stored);

        String email = jwtService.extractEmail(refreshTokenValue);
        return generateTokens(email, response);
    }

    private AuthResponse generateTokens(String email, HttpServletResponse response) {
        String accessToken = jwtService.generateAccessToken(email);
        String refreshToken = jwtService.generateRefreshToken(email);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        RefreshToken entity = new RefreshToken();
        entity.setTokenHash(hashToken(refreshToken));
        entity.setUser(user);
        entity.setExpiresAt(Instant.now().plusMillis(jwtService.getRefreshExpirationMs()));
        entity.setRevoked(false);
        refreshTokenRepository.save(entity);

        Cookie cookie = new Cookie("refresh_token", refreshToken);
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/api/auth");
        cookie.setMaxAge((int) (jwtService.getRefreshExpirationMs() / 1000));
        response.addCookie(cookie);

        return new AuthResponse(accessToken, email, "Autenticación exitosa");
    }

    private String hashToken(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 no disponible", e);
        }
    }
}
