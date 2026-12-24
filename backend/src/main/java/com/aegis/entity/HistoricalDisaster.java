package com.aegis.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "historical_disasters")
public class HistoricalDisaster {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "location_id", nullable = false)
    private Location location;

    @Column(name = "disaster_category", nullable = false, length = 40)
    private String disasterCategory;

    @Column(name = "event_name", nullable = false, length = 160)
    private String eventName;

    @Column(nullable = false, length = 20)
    private String severity;

    @Column(name = "event_date", nullable = false)
    private LocalDate eventDate;

    private Integer casualties = 0;

    @Column(name = "economic_loss_usd")
    private Long economicLossUsd = 0L;

    @Column(name = "data_source", nullable = false, length = 160)
    private String dataSource;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Location getLocation() { return location; }
    public void setLocation(Location location) { this.location = location; }
    public String getDisasterCategory() { return disasterCategory; }
    public void setDisasterCategory(String disasterCategory) { this.disasterCategory = disasterCategory; }
    public String getEventName() { return eventName; }
    public void setEventName(String eventName) { this.eventName = eventName; }
    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }
    public LocalDate getEventDate() { return eventDate; }
    public void setEventDate(LocalDate eventDate) { this.eventDate = eventDate; }
    public Integer getCasualties() { return casualties; }
    public void setCasualties(Integer casualties) { this.casualties = casualties; }
    public Long getEconomicLossUsd() { return economicLossUsd; }
    public void setEconomicLossUsd(Long economicLossUsd) { this.economicLossUsd = economicLossUsd; }
    public String getDataSource() { return dataSource; }
    public void setDataSource(String dataSource) { this.dataSource = dataSource; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public Instant getCreatedAt() { return createdAt; }
}
