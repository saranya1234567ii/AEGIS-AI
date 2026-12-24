package com.aegis.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "locations")
public class Location {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 100)
    private String state;

    @Column(nullable = false, length = 80)
    private String country = "India";

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(name = "elevation_m")
    private Double elevationM = 0.0;

    private Long population = 0L;

    @Column(name = "disaster_prone_categories")
    private String disasterProneCategories;

    @Column(name = "baseline_risk_level", nullable = false, length = 20)
    private String baselineRiskLevel = "LOW";

    @Column(name = "is_monitored", nullable = false)
    private boolean isMonitored = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    public void onUpdate() { this.updatedAt = Instant.now(); }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public Double getElevationM() { return elevationM; }
    public void setElevationM(Double elevationM) { this.elevationM = elevationM; }
    public Long getPopulation() { return population; }
    public void setPopulation(Long population) { this.population = population; }
    public String getDisasterProneCategories() { return disasterProneCategories; }
    public void setDisasterProneCategories(String disasterProneCategories) { this.disasterProneCategories = disasterProneCategories; }
    public String getBaselineRiskLevel() { return baselineRiskLevel; }
    public void setBaselineRiskLevel(String baselineRiskLevel) { this.baselineRiskLevel = baselineRiskLevel; }
    public boolean isMonitored() { return isMonitored; }
    public void setMonitored(boolean monitored) { isMonitored = monitored; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
