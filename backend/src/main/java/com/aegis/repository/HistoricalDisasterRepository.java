package com.aegis.repository;

import com.aegis.entity.HistoricalDisaster;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HistoricalDisasterRepository extends JpaRepository<HistoricalDisaster, Long> {
    List<HistoricalDisaster> findAllByOrderByEventDateDesc();
    List<HistoricalDisaster> findByDisasterCategoryIgnoreCaseOrderByEventDateDesc(String category);
}
