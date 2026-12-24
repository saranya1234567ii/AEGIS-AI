package com.aegis.repository;

import com.aegis.entity.IncidentAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface IncidentAssignmentRepository extends JpaRepository<IncidentAssignment, Long> {
    List<IncidentAssignment> findByIncidentIdOrderByAssignedAtDesc(Long incidentId);
}
