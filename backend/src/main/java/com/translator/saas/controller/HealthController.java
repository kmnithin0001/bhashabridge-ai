package com.translator.saas.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Health check endpoint used by Railway to verify the service is alive.
 * Accessible at GET /api/health (no authentication required).
 */
@RestController
@RequestMapping("/health")
public class HealthController {

    private static final Logger logger = LoggerFactory.getLogger(HealthController.class);

    @Autowired
    private DataSource dataSource;

    @GetMapping
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("service", "bhashabridge-backend");
        response.put("timestamp", Instant.now().toString());

        boolean dbUp = checkDatabase();
        response.put("database", dbUp ? "UP" : "DOWN");
        response.put("status", dbUp ? "UP" : "DEGRADED");

        HttpStatus status = dbUp ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE;
        return ResponseEntity.status(status).body(response);
    }

    private boolean checkDatabase() {
        try (Connection conn = dataSource.getConnection()) {
            boolean valid = conn.isValid(3);
            if (valid) {
                logger.debug("Health check: database connection OK");
            } else {
                logger.warn("Health check: database connection invalid");
            }
            return valid;
        } catch (Exception e) {
            logger.warn("Health check: database unreachable — {}", e.getMessage());
            return false;
        }
    }
}
