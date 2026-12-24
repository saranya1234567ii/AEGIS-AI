package com.aegis.service;

import com.aegis.entity.DisasterAlert;
import com.aegis.entity.Location;
import com.aegis.entity.User;
import com.aegis.repository.DisasterAlertRepository;
import com.aegis.repository.LocationRepository;
import com.aegis.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class AlertService {

    private final DisasterAlertRepository alertRepository;
    private final LocationRepository locationRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AuditService auditService;

    public AlertService(
            DisasterAlertRepository alertRepository,
            LocationRepository locationRepository,
            UserRepository userRepository,
            NotificationService notificationService,
            AuditService auditService
    ) {
        this.alertRepository = alertRepository;
        this.locationRepository = locationRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.auditService = auditService;
    }

    @Transactional
    public DisasterAlert createAlert(
            Long locationId,
            String title,
            String message,
            String disasterCategory,
            String severity,
            String sourceType,
            Integer expiryHours,
            String username
    ) {
        Location loc = locationRepository.findById(locationId)
                .orElseThrow(() -> new IllegalArgumentException("Location not found: " + locationId));
        User creator = username != null ? userRepository.findByUsername(username).orElse(null) : null;

        DisasterAlert alert = new DisasterAlert();
        alert.setLocation(loc);
        alert.setCreatedBy(creator);
        alert.setTitle(title);
        alert.setMessage(message);
        alert.setDisasterCategory(disasterCategory.toUpperCase());
        alert.setSeverity(severity.toUpperCase());
        alert.setSourceType(sourceType != null ? sourceType.toUpperCase() : "AI_RISK_ESTIMATE");
        alert.setActive(true);
        alert.setExpiresAt(Instant.now().plus(expiryHours != null ? expiryHours : 24, ChronoUnit.HOURS));

        DisasterAlert saved = alertRepository.save(alert);
        notificationService.dispatchAlertNotifications(saved);
        auditService.log(creator != null ? creator.getId() : null, username, "ALERT_CREATED", "DisasterAlert", saved.getId().toString(), title);
        return saved;
    }

    @Transactional
    public DisasterAlert acknowledgeAlert(Long alertId, String username) {
        DisasterAlert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new IllegalArgumentException("Alert not found: " + alertId));
        User user = userRepository.findByUsername(username).orElse(null);
        alert.setAcknowledged(true);
        alert.setAcknowledgedBy(user);
        alert.setAcknowledgedAt(Instant.now());
        DisasterAlert saved = alertRepository.save(alert);
        auditService.log(user != null ? user.getId() : null, username, "ALERT_ACKNOWLEDGED", "DisasterAlert", saved.getId().toString(), "Alert acknowledged");
        return saved;
    }

    @Transactional
    public DisasterAlert deactivateAlert(Long alertId, String username) {
        DisasterAlert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new IllegalArgumentException("Alert not found: " + alertId));
        alert.setActive(false);
        DisasterAlert saved = alertRepository.save(alert);
        auditService.log(null, username, "ALERT_DEACTIVATED", "DisasterAlert", saved.getId().toString(), "Alert deactivated");
        return saved;
    }
}
