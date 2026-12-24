package com.aegis.repository;

import com.aegis.entity.DisasterPrediction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DisasterPredictionRepository extends JpaRepository<DisasterPrediction, Long> {
    Page<DisasterPrediction> findAllByOrderByPredictedAtDesc(Pageable pageable);
    Page<DisasterPrediction> findByDisasterCategoryOrderByPredictedAtDesc(String disasterCategory, Pageable pageable);
    Page<DisasterPrediction> findByLocationIdOrderByPredictedAtDesc(Long locationId, Pageable pageable);
    List<DisasterPrediction> findTop50ByOrderByPredictedAtDesc();
    long countByRiskLevelIn(List<String> riskLevels);
}
