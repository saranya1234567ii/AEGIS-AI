package com.aegis.controller;

import com.aegis.entity.EmergencyContact;
import com.aegis.entity.EmergencyIncident;
import com.aegis.entity.IncidentAssignment;
import com.aegis.entity.ResponseTeam;
import com.aegis.repository.EmergencyContactRepository;
import com.aegis.repository.EmergencyIncidentRepository;
import com.aegis.repository.IncidentAssignmentRepository;
import com.aegis.repository.ResponseTeamRepository;
import com.aegis.service.EmergencyResponseService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/emergency")
public class EmergencyController {

    private final EmergencyContactRepository contactRepository;
    private final ResponseTeamRepository teamRepository;
    private final EmergencyIncidentRepository incidentRepository;
    private final IncidentAssignmentRepository assignmentRepository;
    private final EmergencyResponseService responseService;

    public EmergencyController(
            EmergencyContactRepository contactRepository,
            ResponseTeamRepository teamRepository,
            EmergencyIncidentRepository incidentRepository,
            IncidentAssignmentRepository assignmentRepository,
            EmergencyResponseService responseService
    ) {
        this.contactRepository = contactRepository;
        this.teamRepository = teamRepository;
        this.incidentRepository = incidentRepository;
        this.assignmentRepository = assignmentRepository;
        this.responseService = responseService;
    }

    public record ReportIncidentRequest(
            Long locationId,
            String title,
            String description,
            String disasterCategory,
            String severity,
            Integer affectedPeopleEstimate
    ) {}

    public record AssignTeamRequest(Long teamId, String notes) {}
    public record UpdateStatusRequest(String status) {}

    @GetMapping("/contacts")
    public List<EmergencyContact> contacts(@RequestParam(required = false) String category) {
        if (category != null && !category.isBlank()) {
            return contactRepository.findByCategoryIgnoreCase(category);
        }
        return contactRepository.findAllByOrderByCategoryAscOrganizationNameAsc();
    }

    @GetMapping("/teams")
    public List<ResponseTeam> teams() {
        return teamRepository.findAllByOrderByNameAsc();
    }

    @GetMapping("/incidents")
    public Page<EmergencyIncident> incidents(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return incidentRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, Math.min(size, 100)));
    }

    @PostMapping("/incidents")
    public EmergencyIncident reportIncident(@RequestBody ReportIncidentRequest req, Authentication auth) {
        return responseService.reportIncident(
                req.locationId(), req.title(), req.description(),
                req.disasterCategory(), req.severity(), req.affectedPeopleEstimate(),
                auth.getName()
        );
    }

    @PostMapping("/incidents/{id}/assign")
    @PreAuthorize("hasAnyRole('ADMIN', 'DISASTER_MANAGER')")
    public IncidentAssignment assignTeam(@PathVariable Long id, @RequestBody AssignTeamRequest req, Authentication auth) {
        return responseService.assignTeam(id, req.teamId(), req.notes(), auth.getName());
    }

    @GetMapping("/incidents/{id}/assignments")
    public List<IncidentAssignment> assignments(@PathVariable Long id) {
        return assignmentRepository.findByIncidentIdOrderByAssignedAtDesc(id);
    }

    @PatchMapping("/incidents/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'DISASTER_MANAGER', 'RESPONDER')")
    public EmergencyIncident updateStatus(@PathVariable Long id, @RequestBody UpdateStatusRequest req, Authentication auth) {
        return responseService.updateIncidentStatus(id, req.status(), auth.getName());
    }
}
