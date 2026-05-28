package com.translator.saas.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Column(name = "subscription_type", nullable = false)
    private String subscriptionType; // "FREE", "PRO", "BUSINESS"

    @Column(name = "api_calls_limit", nullable = false)
    private int apiCallsLimit;

    @Column(name = "api_calls_used", nullable = false)
    private int apiCallsUsed;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.subscriptionType == null) {
            this.subscriptionType = "FREE";
        }
        if (this.apiCallsLimit == 0) {
            this.apiCallsLimit = 20; // 20 free translations/day by default
        }
        if (this.role == null) {
            this.role = Role.ROLE_USER;
        }
    }
}
