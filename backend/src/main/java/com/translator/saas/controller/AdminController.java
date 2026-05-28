package com.translator.saas.controller;

import com.translator.saas.model.Payment;
import com.translator.saas.repository.PaymentRepository;
import com.translator.saas.repository.TranslationRepository;
import com.translator.saas.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TranslationRepository translationRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> getAdminStats() {
        long totalUsers = userRepository.count();
        long totalTranslations = translationRepository.count();

        List<Payment> payments = paymentRepository.findAll();
        double totalRevenue = payments.stream()
                .filter(p -> "SUCCESS".equalsIgnoreCase(p.getStatus()))
                .mapToDouble(Payment::getAmount)
                .sum();

        long freeUsers = userRepository.findAll().stream().filter(u -> "FREE".equalsIgnoreCase(u.getSubscriptionType())).count();
        long proUsers = userRepository.findAll().stream().filter(u -> "PRO".equalsIgnoreCase(u.getSubscriptionType())).count();
        long bizUsers = userRepository.findAll().stream().filter(u -> "BUSINESS".equalsIgnoreCase(u.getSubscriptionType())).count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("totalTranslations", totalTranslations);
        stats.put("totalRevenue", totalRevenue);

        Map<String, Long> planDistribution = new HashMap<>();
        planDistribution.put("FREE", freeUsers);
        planDistribution.put("PRO", proUsers);
        planDistribution.put("BUSINESS", bizUsers);
        stats.put("planDistribution", planDistribution);

        // Language analytics mock stats for premium presentation
        Map<String, Integer> languageStats = new HashMap<>();
        languageStats.put("Telugu", 450);
        languageStats.put("Hindi", 620);
        languageStats.put("Tamil", 380);
        languageStats.put("Kannada", 290);
        languageStats.put("Malayalam", 210);
        languageStats.put("English", 740);
        stats.put("languageUsage", languageStats);

        // System CPU Load and standard mock values for admin visual telemetry
        stats.put("systemHealth", "Healthy");
        stats.put("cpuUsage", "12%");
        stats.put("memoryUsed", "256MB");

        return ResponseEntity.ok(stats);
    }
}
