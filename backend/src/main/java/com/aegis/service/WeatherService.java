package com.aegis.service;

import com.aegis.entity.Location;
import com.aegis.entity.WeatherObservation;
import com.aegis.repository.LocationRepository;
import com.aegis.repository.WeatherObservationRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class WeatherService {

    private final RestClient externalRestClient;
    private final LocationRepository locationRepository;
    private final WeatherObservationRepository weatherRepository;
    private final ObjectMapper objectMapper;
    private final String openMeteoBaseUrl;

    public WeatherService(
            RestClient externalRestClient,
            LocationRepository locationRepository,
            WeatherObservationRepository weatherRepository,
            ObjectMapper objectMapper,
            @Value("${aegis.weather.open-meteo-base-url:https://api.open-meteo.com/v1}") String openMeteoBaseUrl
    ) {
        this.externalRestClient = externalRestClient;
        this.locationRepository = locationRepository;
        this.weatherRepository = weatherRepository;
        this.objectMapper = objectMapper;
        this.openMeteoBaseUrl = openMeteoBaseUrl;
    }

    public Map<String, Object> getLiveWeatherForLocation(Long locationId) {
        Location loc = locationRepository.findById(locationId)
                .orElseThrow(() -> new IllegalArgumentException("Location not found: " + locationId));
        return fetchAndStoreWeather(loc);
    }

    public Map<String, Object> getLiveWeatherByCoords(double lat, double lon, String label) {
        String url = String.format(
                "%s/forecast?latitude=%s&longitude=%s&current=temperature_2m,relative_humidity_2m,rain,surface_pressure,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=auto&forecast_days=5",
                openMeteoBaseUrl, lat, lon
        );
        try {
            String raw = externalRestClient.get().uri(url).retrieve().body(String.class);
            JsonNode root = objectMapper.readTree(raw);
            JsonNode current = root.path("current");
            int code = current.path("weather_code").asInt(0);

            Map<String, Object> result = new HashMap<>();
            result.put("locationName", label != null ? label : String.format("%.4f, %.4f", lat, lon));
            result.put("latitude", lat);
            result.put("longitude", lon);
            result.put("temperatureC", current.path("temperature_2m").asDouble());
            result.put("humidityPct", current.path("relative_humidity_2m").asDouble());
            result.put("rainfallMm", current.path("rain").asDouble());
            result.put("pressureHpa", current.path("surface_pressure").asDouble());
            result.put("windSpeedKmh", current.path("wind_speed_10m").asDouble());
            result.put("weatherCondition", decodeWmoCode(code));
            result.put("observedAt", Instant.now().toString());
            result.put("source", "Open-Meteo Live API");
            result.put("isStale", false);
            result.put("connectionError", null);
            result.put("dailyForecast", root.path("daily"));
            return result;
        } catch (Exception ex) {
            Map<String, Object> err = new HashMap<>();
            err.put("locationName", label != null ? label : String.format("%.4f, %.4f", lat, lon));
            err.put("latitude", lat);
            err.put("longitude", lon);
            err.put("isStale", true);
            err.put("source", "Open-Meteo Live API (Unavailable)");
            err.put("connectionError", "Unable to reach Open-Meteo API: " + ex.getMessage());
            return err;
        }
    }

    private Map<String, Object> fetchAndStoreWeather(Location loc) {
        String url = String.format(
                "%s/forecast?latitude=%s&longitude=%s&current=temperature_2m,relative_humidity_2m,rain,surface_pressure,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=auto&forecast_days=5",
                openMeteoBaseUrl, loc.getLatitude(), loc.getLongitude()
        );
        try {
            String raw = externalRestClient.get().uri(url).retrieve().body(String.class);
            JsonNode root = objectMapper.readTree(raw);
            JsonNode current = root.path("current");

            double temp = current.path("temperature_2m").asDouble();
            double hum = current.path("relative_humidity_2m").asDouble();
            double rain = current.path("rain").asDouble();
            double pressure = current.path("surface_pressure").asDouble();
            double wind = current.path("wind_speed_10m").asDouble();
            String cond = decodeWmoCode(current.path("weather_code").asInt(0));

            WeatherObservation obs = new WeatherObservation();
            obs.setLocation(loc);
            obs.setTemperatureC(temp);
            obs.setHumidityPct(hum);
            obs.setRainfallMm(rain);
            obs.setPressureHpa(pressure);
            obs.setWindSpeedKmh(wind);
            obs.setWeatherCondition(cond);
            obs.setSource("Open-Meteo Live API");
            obs.setStale(false);
            obs.setObservedAt(Instant.now());
            weatherRepository.save(obs);

            Map<String, Object> res = new HashMap<>();
            res.put("locationId", loc.getId());
            res.put("locationName", loc.getName());
            res.put("state", loc.getState());
            res.put("latitude", loc.getLatitude());
            res.put("longitude", loc.getLongitude());
            res.put("temperatureC", temp);
            res.put("humidityPct", hum);
            res.put("rainfallMm", rain);
            res.put("pressureHpa", pressure);
            res.put("windSpeedKmh", wind);
            res.put("weatherCondition", cond);
            res.put("observedAt", obs.getObservedAt().toString());
            res.put("source", obs.getSource());
            res.put("isStale", false);
            res.put("connectionError", null);
            res.put("dailyForecast", root.path("daily"));
            return res;
        } catch (Exception ex) {
            Optional<WeatherObservation> lastOpt = weatherRepository.findTopByLocationIdOrderByObservedAtDesc(loc.getId());
            Map<String, Object> fallback = new HashMap<>();
            fallback.put("locationId", loc.getId());
            fallback.put("locationName", loc.getName());
            fallback.put("state", loc.getState());
            fallback.put("latitude", loc.getLatitude());
            fallback.put("longitude", loc.getLongitude());
            fallback.put("isStale", true);
            fallback.put("connectionError", "Live weather API unavailable (" + ex.getClass().getSimpleName() + "). Showing last recorded observation if available.");
            if (lastOpt.isPresent()) {
                WeatherObservation last = lastOpt.get();
                fallback.put("temperatureC", last.getTemperatureC());
                fallback.put("humidityPct", last.getHumidityPct());
                fallback.put("rainfallMm", last.getRainfallMm());
                fallback.put("pressureHpa", last.getPressureHpa());
                fallback.put("windSpeedKmh", last.getWindSpeedKmh());
                fallback.put("weatherCondition", last.getWeatherCondition());
                fallback.put("observedAt", last.getObservedAt().toString());
                fallback.put("source", last.getSource() + " (CACHED / STALE)");
            } else {
                fallback.put("source", "No cached observation available");
            }
            return fallback;
        }
    }

    private String decodeWmoCode(int code) {
        if (code == 0) return "Clear sky";
        if (code <= 3) return "Partly cloudy";
        if (code == 45 || code == 48) return "Foggy";
        if (code >= 51 && code <= 57) return "Drizzle";
        if (code >= 61 && code <= 67) return "Rain";
        if (code >= 80 && code <= 82) return "Rain showers";
        if (code >= 95) return "Thunderstorm";
        return "Cloudy / Variable";
    }
}
