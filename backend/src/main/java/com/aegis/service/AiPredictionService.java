package com.aegis.service;

import com.aegis.entity.DisasterPrediction;
import com.aegis.entity.Location;
import com.aegis.entity.PredictionHistory;
import com.aegis.entity.User;
import com.aegis.repository.DisasterPredictionRepository;
import com.aegis.repository.LocationRepository;
import com.aegis.repository.PredictionHistoryRepository;
import com.aegis.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
public class AiPredictionService {

    private final RestClient aiRestClient;
    private final LocationRepository locationRepository;
    private final UserRepository userRepository;
    private final DisasterPredictionRepository predictionRepository;
    private final PredictionHistoryRepository historyRepository;
    private final ObjectMapper objectMapper;
    private final AuditService auditService;

    public AiPredictionService(
            RestClient aiRestClient,
            LocationRepository locationRepository,
            UserRepository userRepository,
            DisasterPredictionRepository predictionRepository,
            PredictionHistoryRepository historyRepository,
            ObjectMapper objectMapper,
            AuditService auditService
    ) {
        this.aiRestClient = aiRestClient;
        this.locationRepository = locationRepository;
        this.userRepository = userRepository;
        this.predictionRepository = predictionRepository;
        this.historyRepository = historyRepository;
        this.objectMapper = objectMapper;
        this.auditService = auditService;
    }

    @Transactional
    public DisasterPrediction runPrediction(Long locationId, String category, Map<String, Object> inputs, String username) {
        Location location = locationRepository.findById(locationId)
                .orElseThrow(() -> new IllegalArgumentException("Location not found: " + locationId));
        User user = username != null ? userRepository.findByUsername(username).orElse(null) : null;

        String cat = category.toUpperCase();
        String endpoint = switch (cat) {
            case "FLOOD" -> "/predict/flood";
            case "CYCLONE" -> "/predict/cyclone";
            case "LANDSLIDE" -> "/predict/landslide";
            case "HEATWAVE" -> "/predict/heatwave";
            case "DROUGHT" -> "/predict/drought";
            case "WILDFIRE" -> "/predict/wildfire";
            case "EXTREME_RAINFALL" -> "/predict/extreme-rainfall";
            case "EARTHQUAKE" -> "/predict/earthquake-hazard";
            default -> throw new IllegalArgumentException("Unsupported disaster category: " + category);
        };

        if ("EARTHQUAKE".equals(cat)) {
            inputs.putIfAbsent("latitude", location.getLatitude());
            inputs.putIfAbsent("longitude", location.getLongitude());
        }

        DisasterPrediction pred = new DisasterPrediction();
        pred.setLocation(location);
        pred.setRequestedBy(user);
        pred.setDisasterCategory(cat);
        pred.setPredictedAt(Instant.now());

        try {
            String responseJson = aiRestClient.post()
                    .uri(endpoint)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(inputs)
                    .retrieve()
                    .body(String.class);

            JsonNode node = objectMapper.readTree(responseJson);
            pred.setRiskLevel(node.path("risk_level").asText("MODERATE"));
            pred.setRiskScore(node.path("risk_score").asDouble(0.35));
            pred.setConfidenceScore(node.path("confidence_score").isNull() ? null : node.path("confidence_score").asDouble());
            pred.setSimulated(node.path("is_simulated").asBoolean(false));
            pred.setModelName(node.path("model_name").asText("AEGIS-AI-Model"));
            pred.setModelVersion(node.path("model_version").asText("1.0.0"));
            pred.setDataSource(node.path("data_source").asText("Python AI/ML Microservice"));
            pred.setInputParametersJson(objectMapper.writeValueAsString(node.path("input_parameters")));
            pred.setContributingFactorsJson(objectMapper.writeValueAsString(node.path("contributing_factors")));
            pred.setPreventiveActionsJson(objectMapper.writeValueAsString(node.path("preventive_actions")));
        } catch (Exception ex) {
            // Honest fallback if Python AI service is unavailable
            double fallbackScore = 0.30;
            pred.setRiskLevel("MODERATE");
            pred.setRiskScore(fallbackScore);
            pred.setConfidenceScore(null);
            pred.setSimulated(true);
            pred.setModelName("AEGIS-Fallback-Baseline");
            pred.setModelVersion("1.0.0-fallback");
            pred.setDataSource("Fallback baseline (Python AI service unavailable: " + ex.getClass().getSimpleName() + ")");
            try {
                pred.setInputParametersJson(objectMapper.writeValueAsString(inputs));
                pred.setContributingFactorsJson(objectMapper.writeValueAsString(List.of(Map.of(
                        "factor", "AI Service Connection",
                        "value", "Unavailable",
                        "impact", "MODERATE",
                        "description", "Python ML service could not be reached; conservative baseline returned."
                ))));
                pred.setPreventiveActionsJson(objectMapper.writeValueAsString(List.of(
                        "Verify local weather bulletins and retry AI assessment when service is online."
                )));
            } catch (Exception ignored) {
                pred.setInputParametersJson("{}");
                pred.setContributingFactorsJson("[]");
                pred.setPreventiveActionsJson("[]");
            }
        }

        DisasterPrediction saved = predictionRepository.save(pred);

        PredictionHistory history = new PredictionHistory();
        history.setPredictionId(saved.getId());
        history.setLocation(location);
        history.setDisasterCategory(saved.getDisasterCategory());
        history.setRiskLevel(saved.getRiskLevel());
        history.setRiskScore(saved.getRiskScore());
        history.setRecordedAt(saved.getPredictedAt());
        historyRepository.save(history);

        auditService.log(
                user != null ? user.getId() : null,
                username != null ? username : "system",
                "PREDICTION_EXECUTED",
                "DisasterPrediction",
                saved.getId().toString(),
                cat + " for " + location.getName() + " -> " + saved.getRiskLevel() + " (" + saved.getRiskScore() + ")"
        );

        return saved;
    }

    public Map<String, Object> checkAiHealth() {
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> resp = aiRestClient.get().uri("/health").retrieve().body(Map.class);
            return resp != null ? resp : Map.of("status", "DOWN");
        } catch (Exception ex) {
            return Map.of("status", "DOWN", "error", ex.getMessage());
        }
    }
}
