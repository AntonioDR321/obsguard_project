package com.obsguard.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "severity_levels")
@Getter @Setter @NoArgsConstructor
public class SeverityLevel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, unique = true, length = 20)
    private String code;

    @Column(length = 120)
    private String description;

    @Column(nullable = false)
    private Short weight;
}
