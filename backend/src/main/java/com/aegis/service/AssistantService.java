package com.aegis.service;

import com.aegis.entity.DisasterAlert;
import com.aegis.entity.DisasterPrediction;
import com.aegis.entity.Location;
import com.aegis.repository.DisasterAlertRepository;
import com.aegis.repository.DisasterPredictionRepository;
import com.aegis.repository.LocationRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.*;

@Service
public class AssistantService {

    private final RestClient externalRestClient;
    private final AnalyticsReportService analyticsService;
    private final DisasterAlertRepository alertRepository;
    private final LocationRepository locationRepository;
    private final DisasterPredictionRepository predictionRepository;
    private final ObjectMapper objectMapper;
    private final String geminiApiKey;
    private final String geminiModel;

    public AssistantService(
            RestClient externalRestClient,
            AnalyticsReportService analyticsService,
            DisasterAlertRepository alertRepository,
            LocationRepository locationRepository,
            DisasterPredictionRepository predictionRepository,
            ObjectMapper objectMapper,
            @Value("${aegis.gemini.api-key:}") String geminiApiKey,
            @Value("${aegis.gemini.model:gemini-flash-lite-latest}") String geminiModel
    ) {
        this.externalRestClient = externalRestClient;
        this.analyticsService = analyticsService;
        this.alertRepository = alertRepository;
        this.locationRepository = locationRepository;
        this.predictionRepository = predictionRepository;
        this.objectMapper = objectMapper;
        this.geminiApiKey = geminiApiKey;
        this.geminiModel = geminiModel;
    }

    public Map<String, Object> chat(String userMessage, List<Map<String, String>> history) {
        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            return Map.of(
                    "reply", "AEGIS Intelligence Assistant is not configured yet because GEMINI_API_KEY is not set on the backend server. Please configure GEMINI_API_KEY in Render environment variables.",
                    "configured", false
            );
        }

        String contextSummary = buildLiveContext();
        String systemPrompt = """
                You are AEGIS Intelligence Assistant, the AI disaster intelligence assistant inside the AEGIS AI platform.
                Your scope: disaster risk explanation (Flood, Cyclone, Earthquake, Landslide, Heatwave, Drought, Wildfire, Extreme Rainfall), interpreting AEGIS AI predictions and risk tiers (LOW, MODERATE, HIGH, VERY_HIGH, CRITICAL), live weather & alert interpretation, evacuation & preparedness guidance, and explaining AEGIS AI features.
                Strict rules:
                1. Ground your answers in the LIVE AEGIS DATABASE SNAPSHOT below. Never invent alerts, weather readings, predictions, or statistics not present in the snapshot.
                2. If data is unavailable or zero, state that clearly.
                3. Clearly state that AI risk estimates are decision-support tools and NOT official government warnings.
                4. You are NOT an official emergency authority. For any life-threatening or real emergency, direct users immediately to official services: India National Emergency 112, Police 100, Fire 101, Ambulance 108, State Disaster Helpline 1070, NDMA 1078.
                5. Keep responses concise, structured, and actionable.

                LIVE AEGIS DATABASE SNAPSHOT:
                """ + contextSummary;

        List<Map<String, Object>> contents = new ArrayList<>();
        if (history != null) {
            int start = Math.max(0, history.size() - 6);
            for (int i = start; i < history.size(); i++) {
                Map<String, String> turn = history.get(i);
                String role = "assistant".equalsIgnoreCase(turn.get("role")) ? "model" : "user";
                String text = turn.get("content");
                if (text != null && !text.isBlank()) {
                    contents.add(Map.of("role", role, "parts", List.of(Map.of("text", text))));
                }
            }
        }
        contents.add(Map.of("role", "user", "parts", List.of(Map.of("text", userMessage))));

        Map<String, Object> payload = Map.of(
                "system_instruction", Map.of("parts", List.of(Map.of("text", systemPrompt))),
                "contents", contents,
                "generationConfig", Map.of("temperature", 0.3, "maxOutputTokens", 700)
        );

        List<String> modelsToTry = List.of(geminiModel, "gemini-flash-latest");
        String lastError = "Gemini provider unavailable";

        for (String model : modelsToTry.stream().distinct().toList()) {
            try {
                String url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + geminiApiKey;
                String raw = externalRestClient.post()
                        .uri(url)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(payload)
                        .retrieve()
                        .body(String.class);

                JsonNode root = objectMapper.readTree(raw);
                JsonNode textNode = root.path("candidates").path(0).path("content").path("parts").path(0).path("text");
                if (!textNode.isMissingNode() && !textNode.asText().isBlank()) {
                    return Map.of(
                            "reply", textNode.asText().trim(),
                            "model", model,
                            "configured", true
                    );
                }
            } catch (Exception ex) {
                // Never include API key in error details
                lastError = ex.getClass().getSimpleName();
            }
        }

        return Map.of(
                "reply", "AEGIS Intelligence Assistant could not reach the AI provider right now (" + lastError + "). Please try again shortly. For urgent emergencies, call 112 / 1070 / 108.",
                "configured", true,
                "error", lastError
        );
    }

    private String buildLiveContext() {
        try {
            Map<String, Object> summary = analyticsService.getDashboardSummary();
            List<DisasterAlert> activeAlerts = alertRepository.findByIsActiveTrueOrderByCreatedAtDesc();
            List<Location> locations = locationRepository.findByIsMonitoredTrueOrderByNameAsc();
            List<DisasterPrediction> recentPreds = predictionRepository.findTop50ByOrderByPredictedAtDesc();

            StringBuilder sb = new StringBuilder();
            sb.append("Monitored Locations (").append(locations.size()).append("): ");
            sb.append(String.join(", ", locations.stream().limit(15).map(l -> l.getName() + " (" + l.getState() + ", baseline=" + l.getBaselineRiskLevel() + ")").toList())).append("\n");
            sb.append("Summary: activeAlerts=").append(summary.get("activeAlerts"))
              .append(", criticalAlerts=").append(summary.get("criticalAlerts"))
              .append(", totalPredictions=").append(summary.get("totalPredictions"))
              .append(", openIncidents=").append(summary.get("openIncidents")).append("\n");

            if (activeAlerts.isEmpty()) {
                sb.append("Active Alerts: None currently active.\n");
            } else {
                sb.append("Active Alerts: ");
                activeAlerts.stream().limit(5).forEach(a ->
                    sb.append("[").append(a.getSeverity()).append(" ").append(a.getDisasterCategory())
                      .append(" @ ").append(a.getLocation().getName()).append(": ").append(a.getTitle()).append("] ")
                );
                sb.append("\n");
            }

            if (recentPreds.isEmpty()) {
                sb.append("Recent Predictions: None logged yet.\n");
            } else {
                sb.append("Latest Predictions (up to 5): ");
                recentPreds.stream().limit(5).forEach(p ->
                    sb.append("[").append(p.getLocation().getName()).append(" ")
                      .append(p.getDisasterCategory()).append("=").append(p.getRiskLevel())
                      .append(" (").append(String.format("%.2f", p.getRiskScore())).append(")] ")
                );
                sb.append("\n");
            }
            return sb.toString();
        } catch (Exception ex) {
            return "Database summary temporarily unavailable.";
        }
    }
}
