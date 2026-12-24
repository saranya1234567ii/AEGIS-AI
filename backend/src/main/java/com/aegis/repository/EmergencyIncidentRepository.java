package com.aegis.repository;

import com.aegis.entity.EmergencyIncident;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmergencyIncidentRepository extends JpaRepository<EmergencyIncident, Long> {
    Page<EmergencyIncident> findAllByOrderByCreatedAtDesc(Pageable pageable);
    long countByStatusNot(String status);
}
