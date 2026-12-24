package com.aegis.controller;

import com.aegis.entity.DisasterPrediction;
import com.aegis.repository.DisasterPredictionRepository;
import com.aegis.service.AiPredictionService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/predictions")
public class PredictionController {

    private final AiPredictionService predictionService;
    private final DisasterPredictionRepository predictionRepository;

    public PredictionController(AiPredictionService predictionService, DisasterPredictionRepository predictionRepository) {
        this.predictionService = predictionService;
        this.predictionRepository = predictionRepository;
    }

    public record RunPredictionRequest(Long locationId, String category, Map<String, Object> inputs) {}

    @PostMapping
    public DisasterPrediction predict(@RequestBody RunPredictionRequest req, Authentication auth) {
        String username = auth != null ? auth.getName() : null;
        Map<String, Object> inputMap = req.inputs() != null ? new HashMap<>(req.inputs()) : new HashMap<>();
        return predictionService.runPrediction(req.locationId(), req.category(), inputMap, username);
    }

    @GetMapping
    public Page<DisasterPrediction> listPredictions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String category
    ) {
        PageRequest pr = PageRequest.of(page, Math.min(size, 100));
        if (category != null && !category.isBlank()) {
            return predictionRepository.findByDisasterCategoryOrderByPredictedAtDesc(category.toUpperCase(), pr);
        }
        return predictionRepository.findAllByOrderByPredictedAtDesc(pr);
    }
}
