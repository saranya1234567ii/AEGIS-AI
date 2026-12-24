package com.aegis.service;

import com.aegis.entity.*;
import com.aegis.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class EmergencyResponseService {

    private final EmergencyIncidentRepository incidentRepository;
    private final ResponseTeamRepository teamRepository;
    private final IncidentAssignmentRepository assignmentRepository;
    private final LocationRepository locationRepository;
    private final UserRepository userRepository;
    private final AuditService auditService;

    public EmergencyResponseService(
            EmergencyIncidentRepository incidentRepository,
            ResponseTeamRepository teamRepository,
            IncidentAssignmentRepository assignmentRepository,
            LocationRepository locationRepository,
            UserRepository userRepository,
            AuditService auditService
    ) {
        this.incidentRepository = incidentRepository;
        this.teamRepository = teamRepository;
        this.assignmentRepository = assignmentRepository;
        this.locationRepository = locationRepository;
        this.userRepository = userRepository;
        this.auditService = auditService;
    }

    @Transactional
    public EmergencyIncident reportIncident(
            Long locationId,
            String title,
            String description,
            String disasterCategory,
            String severity,
            Integer affectedPeople,
            String username
    ) {
        Location loc = locationRepository.findById(locationId)
                .orElseThrow(() -> new IllegalArgumentException("Location not found: " + locationId));
        User reporter = username != null ? userRepository.findByUsername(username).orElse(null) : null;

        EmergencyIncident incident = new EmergencyIncident();
        incident.setLocation(loc);
        incident.setReportedBy(reporter);
        incident.setTitle(title);
        incident.setDescription(description);
        incident.setDisasterCategory(disasterCategory.toUpperCase());
        incident.setSeverity(severity.toUpperCase());
        incident.setStatus("REPORTED");
        incident.setAffectedPeopleEstimate(affectedPeople != null ? affectedPeople : 0);
        incident.setLatitude(loc.getLatitude());
        incident.setLongitude(loc.getLongitude());

        EmergencyIncident saved = incidentRepository.save(incident);
        auditService.log(reporter != null ? reporter.getId() : null, username, "INCIDENT_REPORTED", "EmergencyIncident", saved.getId().toString(), title);
        return saved;
    }

    @Transactional
    public IncidentAssignment assignTeam(Long incidentId, Long teamId, String notes, String username) {
        EmergencyIncident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new IllegalArgumentException("Incident not found: " + incidentId));
        ResponseTeam team = teamRepository.findById(teamId)
                .orElseThrow(() -> new IllegalArgumentException("Response team not found: " + teamId));
        User assigner = username != null ? userRepository.findByUsername(username).orElse(null) : null;

        IncidentAssignment assignment = new IncidentAssignment();
        assignment.setIncident(incident);
        assignment.setResponseTeam(team);
        assignment.setAssignedBy(assigner);
        assignment.setStatus("DISPATCHED");
        assignment.setNotes(notes);

        incident.setStatus("DISPATCHED");
        incidentRepository.save(incident);

        team.setStatus("DEPLOYED");
        teamRepository.save(team);

        IncidentAssignment saved = assignmentRepository.save(assignment);
        auditService.log(assigner != null ? assigner.getId() : null, username, "TEAM_ASSIGNED", "EmergencyIncident", incidentId.toString(), "Assigned " + team.getName());
        return saved;
    }

    @Transactional
    public EmergencyIncident updateIncidentStatus(Long incidentId, String status, String username) {
        EmergencyIncident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new IllegalArgumentException("Incident not found: " + incidentId));
        String normalized = status.toUpperCase();
        incident.setStatus(normalized);
        if ("CLOSED".equals(normalized)) {
            incident.setClosedAt(Instant.now());
        }
        EmergencyIncident saved = incidentRepository.save(incident);
        auditService.log(null, username, "INCIDENT_STATUS_UPDATED", "EmergencyIncident", incidentId.toString(), "Status -> " + normalized);
        return saved;
    }
}
