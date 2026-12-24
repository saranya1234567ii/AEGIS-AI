package com.aegis.controller;

import com.aegis.service.AiPredictionService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final JdbcTemplate jdbcTemplate;
    private final AiPredictionService aiPredictionService;

    public HealthController(JdbcTemplate jdbcTemplate, AiPredictionService aiPredictionService) {
        this.jdbcTemplate = jdbcTemplate;
        this.aiPredictionService = aiPredictionService;
    }

    @GetMapping
    public Map<String, Object> health() {
        String dbStatus = "DOWN";
        try {
            jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            dbStatus = "UP";
        } catch (Exception ignored) {}

        Map<String, Object> aiHealth = aiPredictionService.checkAiHealth();
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("status", "UP");
        res.put("service", "aegis-ai-backend");
        res.put("database", dbStatus);
        res.put("aiService", aiHealth);
        res.put("timestamp", Instant.now().toString());
        return res;
    }
}
