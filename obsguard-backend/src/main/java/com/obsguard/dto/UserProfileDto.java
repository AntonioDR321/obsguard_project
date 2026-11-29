package com.obsguard.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter @AllArgsConstructor
public class UserProfileDto {
    private Integer id;
    private String email;
    private boolean githubConnected;
    private String status;
    private LocalDateTime createdAt;
}
