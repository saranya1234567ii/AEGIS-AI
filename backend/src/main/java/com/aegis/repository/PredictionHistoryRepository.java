package com.aegis.repository;

import com.aegis.entity.PredictionHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PredictionHistoryRepository extends JpaRepository<PredictionHistory, Long> {
    List<PredictionHistory> findTop100ByOrderByRecordedAtDesc();
}
