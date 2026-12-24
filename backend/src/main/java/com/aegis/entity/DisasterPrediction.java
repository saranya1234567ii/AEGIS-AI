package com.aegis.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "disaster_predictions")
public class DisasterPrediction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "location_id", nullable = false)
    private Location location;

    @com.fasterxml.jackson.annotation.JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requested_by_user_id")
    private User requestedBy;

    @Column(name = "disaster_category", nullable = false, length = 40)
    private String disasterCategory;

    @Column(name = "risk_level", nullable = false, length = 20)
    private String riskLevel;

    @Column(name = "risk_score", nullable = false)
    private Double riskScore;

    @Column(name = "confidence_score")
    private Double confidenceScore;

    @Column(name = "is_simulated", nullable = false)
    private boolean isSimulated = false;

    @Column(name = "model_name", nullable = false, length = 100)
    private String modelName;

    @Column(name = "model_version", nullable = false, length = 40)
    private String modelVersion;

    @Column(name = "data_source", nullable = false, length = 160)
    private String dataSource;

    @Column(name = "input_parameters_json", nullable = false, columnDefinition = "TEXT")
    private String inputParametersJson;

    @Column(name = "contributing_factors_json", nullable = false, columnDefinition = "TEXT")
    private String contributingFactorsJson;

    @Column(name = "preventive_actions_json", nullable = false, columnDefinition = "TEXT")
    private String preventiveActionsJson;

    @Column(name = "predicted_at", nullable = false)
    private Instant predictedAt = Instant.now();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Location getLocation() { return location; }
    public void setLocation(Location location) { this.location = location; }
    public User getRequestedBy() { return requestedBy; }
    public void setRequestedBy(User requestedBy) { this.requestedBy = requestedBy; }
    public String getDisasterCategory() { return disasterCategory; }
    public void setDisasterCategory(String disasterCategory) { this.disasterCategory = disasterCategory; }
    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }
    public Double getRiskScore() { return riskScore; }
    public void setRiskScore(Double riskScore) { this.riskScore = riskScore; }
    public Double getConfidenceScore() { return confidenceScore; }
    public void setConfidenceScore(Double confidenceScore) { this.confidenceScore = confidenceScore; }
    public boolean isSimulated() { return isSimulated; }
    public void setSimulated(boolean simulated) { isSimulated = simulated; }
    public String getModelName() { return modelName; }
    public void setModelName(String modelName) { this.modelName = modelName; }
    public String getModelVersion() { return modelVersion; }
    public void setModelVersion(String modelVersion) { this.modelVersion = modelVersion; }
    public String getDataSource() { return dataSource; }
    public void setDataSource(String dataSource) { this.dataSource = dataSource; }
    public String getInputParametersJson() { return inputParametersJson; }
    public void setInputParametersJson(String inputParametersJson) { this.inputParametersJson = inputParametersJson; }
    public String getContributingFactorsJson() { return contributingFactorsJson; }
    public void setContributingFactorsJson(String contributingFactorsJson) { this.contributingFactorsJson = contributingFactorsJson; }
    public String getPreventiveActionsJson() { return preventiveActionsJson; }
    public void setPreventiveActionsJson(String preventiveActionsJson) { this.preventiveActionsJson = preventiveActionsJson; }
    public Instant getPredictedAt() { return predictedAt; }
    public void setPredictedAt(Instant predictedAt) { this.predictedAt = predictedAt; }
    public Instant getCreatedAt() { return createdAt; }
}
