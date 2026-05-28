package com.translator.saas;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class BackendApplication {

    private static final Logger logger = LoggerFactory.getLogger(BackendApplication.class);

    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
        logStartupInfo();
    }

    private static void logStartupInfo() {
        String port       = System.getenv().getOrDefault("PORT", "8080");
        String dbHost     = System.getenv().getOrDefault("DB_HOST", "localhost");
        String dbPort     = System.getenv().getOrDefault("DB_PORT", "3306");
        String dbName     = System.getenv().getOrDefault("DB_NAME", "bhashabridge");
        String dbUser     = System.getenv().getOrDefault("DB_USERNAME", "root");
        boolean hasGemini = isSet(System.getenv("GEMINI_API_KEY"));
        boolean hasJwt    = isSet(System.getenv("JWT_SECRET"));

        logger.info("=======================================================");
        logger.info("  BhashaBridge AI Backend started successfully");
        logger.info("  Server port      : {}", port);
        logger.info("  Context path     : /api");
        logger.info("  DB host          : {}:{}/{}", dbHost, dbPort, dbName);
        logger.info("  DB user          : {}", dbUser);
        logger.info("  Gemini API key   : {}", hasGemini ? "configured" : "NOT SET (using mock)");
        logger.info("  JWT secret       : {}", hasJwt    ? "configured" : "using built-in default (set JWT_SECRET in production)");
        logger.info("=======================================================");
    }

    private static boolean isSet(String value) {
        return value != null && !value.isBlank() && !value.startsWith("mock-");
    }
}
