package com.aegis.controller;

import com.aegis.entity.Location;
import com.aegis.repository.LocationRepository;
import com.aegis.service.WeatherService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class LocationWeatherController {

    private final LocationRepository locationRepository;
    private final WeatherService weatherService;

    public LocationWeatherController(LocationRepository locationRepository, WeatherService weatherService) {
        this.locationRepository = locationRepository;
        this.weatherService = weatherService;
    }

    @GetMapping("/locations")
    public List<Location> listLocations(@RequestParam(required = false) String query, @RequestParam(required = false) String state) {
        if (query != null && !query.isBlank()) {
            return locationRepository.findByNameContainingIgnoreCaseOrStateContainingIgnoreCase(query, query);
        }
        if (state != null && !state.isBlank()) {
            return locationRepository.findByStateIgnoreCase(state);
        }
        return locationRepository.findByIsMonitoredTrueOrderByNameAsc();
    }

    @GetMapping("/weather/location/{locationId}")
    public Map<String, Object> weatherByLocation(@PathVariable Long locationId) {
        return weatherService.getLiveWeatherForLocation(locationId);
    }

    @GetMapping("/weather/coordinates")
    public Map<String, Object> weatherByCoords(
            @RequestParam double lat,
            @RequestParam double lon,
            @RequestParam(required = false) String label
    ) {
        return weatherService.getLiveWeatherByCoords(lat, lon, label);
    }
}
