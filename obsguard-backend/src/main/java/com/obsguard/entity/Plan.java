package com.obsguard.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.math.BigDecimal;

@Entity
@Table(name = "plans")
@Getter @Setter @NoArgsConstructor
public class Plan {

    @Id
    @Column(length = 20)
    private String id;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "billing_frequency", length = 10)
    private String billingFrequency;

    @Column(name = "max_repositories")
    private Short maxRepositories;

    @Column(name = "max_members")
    private Short maxMembers;

    @Column(nullable = false)
    private boolean active = true;
}
