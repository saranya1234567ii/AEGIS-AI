package com.aegis.repository;

import com.aegis.entity.WeatherObservation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface WeatherObservationRepository extends JpaRepository<WeatherObservation, Long> {
    Optional<WeatherObservation> findTopByLocationIdOrderByObservedAtDesc(Long locationId);
}
