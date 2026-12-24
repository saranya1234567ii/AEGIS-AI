package com.aegis.repository;

import com.aegis.entity.Location;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LocationRepository extends JpaRepository<Location, Long> {
    List<Location> findByStateIgnoreCase(String state);
    List<Location> findByIsMonitoredTrueOrderByNameAsc();
    List<Location> findByNameContainingIgnoreCaseOrStateContainingIgnoreCase(String name, String state);
}
