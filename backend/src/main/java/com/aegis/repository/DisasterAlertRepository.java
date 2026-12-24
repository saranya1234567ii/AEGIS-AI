package com.aegis.repository;

import com.aegis.entity.DisasterAlert;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DisasterAlertRepository extends JpaRepository<DisasterAlert, Long> {
    List<DisasterAlert> findByIsActiveTrueOrderByCreatedAtDesc();
    Page<DisasterAlert> findAllByOrderByCreatedAtDesc(Pageable pageable);
    long countByIsActiveTrue();
    long countByIsActiveTrueAndSeverityIn(List<String> severities);
}
