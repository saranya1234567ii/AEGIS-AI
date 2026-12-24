package com.aegis.controller;

import com.aegis.entity.DisasterAlert;
import com.aegis.repository.DisasterAlertRepository;
import com.aegis.service.AlertService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    private final DisasterAlertRepository alertRepository;
    private final AlertService alertService;

    public AlertController(DisasterAlertRepository alertRepository, AlertService alertService) {
        this.alertRepository = alertRepository;
        this.alertService = alertService;
    }

    public record CreateAlertRequest(
            Long locationId,
            String title,
            String message,
            String disasterCategory,
            String severity,
            String sourceType,
            Integer expiryHours
    ) {}

    @GetMapping("/active")
    public List<DisasterAlert> activeAlerts() {
        return alertRepository.findByIsActiveTrueOrderByCreatedAtDesc();
    }

    @GetMapping
    public Page<DisasterAlert> allAlerts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return alertRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, Math.min(size, 100)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'DISASTER_MANAGER')")
    public DisasterAlert createAlert(@RequestBody CreateAlertRequest req, Authentication auth) {
        return alertService.createAlert(
                req.locationId(), req.title(), req.message(),
                req.disasterCategory(), req.severity(), req.sourceType(),
                req.expiryHours(), auth.getName()
        );
    }

    @PostMapping("/{id}/acknowledge")
    public DisasterAlert acknowledge(@PathVariable Long id, Authentication auth) {
        return alertService.acknowledgeAlert(id, auth.getName());
    }

    @PatchMapping("/{id}/deactivate")
    @PreAuthorize("hasAnyRole('ADMIN', 'DISASTER_MANAGER')")
    public DisasterAlert deactivate(@PathVariable Long id, Authentication auth) {
        return alertService.deactivateAlert(id, auth.getName());
    }
}
