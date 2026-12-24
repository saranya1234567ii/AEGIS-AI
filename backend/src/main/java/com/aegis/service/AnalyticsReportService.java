package com.aegis.service;

import com.aegis.entity.DisasterPrediction;
import com.aegis.entity.HistoricalDisaster;
import com.aegis.repository.*;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AnalyticsReportService {

    private final DisasterPredictionRepository predictionRepository;
    private final DisasterAlertRepository alertRepository;
    private final EmergencyIncidentRepository incidentRepository;
    private final HistoricalDisasterRepository historicalRepository;
    private final UserRepository userRepository;
    private final LocationRepository locationRepository;

    public AnalyticsReportService(
            DisasterPredictionRepository predictionRepository,
            DisasterAlertRepository alertRepository,
            EmergencyIncidentRepository incidentRepository,
            HistoricalDisasterRepository historicalRepository,
            UserRepository userRepository,
            LocationRepository locationRepository
    ) {
        this.predictionRepository = predictionRepository;
        this.alertRepository = alertRepository;
        this.incidentRepository = incidentRepository;
        this.historicalRepository = historicalRepository;
        this.userRepository = userRepository;
        this.locationRepository = locationRepository;
    }

    public Map<String, Object> getDashboardSummary() {
        List<DisasterPrediction> recentPredictions = predictionRepository.findTop50ByOrderByPredictedAtDesc();
        List<HistoricalDisaster> historical = historicalRepository.findAllByOrderByEventDateDesc();

        Map<String, Long> categoryDistribution = recentPredictions.stream()
                .collect(Collectors.groupingBy(DisasterPrediction::getDisasterCategory, Collectors.counting()));

        Map<String, Long> historicalByCategory = historical.stream()
                .collect(Collectors.groupingBy(HistoricalDisaster::getDisasterCategory, Collectors.counting()));

        Map<String, Long> riskDistribution = recentPredictions.stream()
                .collect(Collectors.groupingBy(DisasterPrediction::getRiskLevel, Collectors.counting()));

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalMonitoredLocations", locationRepository.count());
        summary.put("totalPredictions", predictionRepository.count());
        summary.put("activeAlerts", alertRepository.countByIsActiveTrue());
        summary.put("criticalAlerts", alertRepository.countByIsActiveTrueAndSeverityIn(List.of("HIGH", "VERY_HIGH", "CRITICAL")));
        summary.put("openIncidents", incidentRepository.countByStatusNot("CLOSED"));
        summary.put("totalHistoricalRecords", historical.size());
        summary.put("totalUsers", userRepository.count());
        summary.put("activeUsers", userRepository.countByEnabledTrue());
        summary.put("predictionCategoryDistribution", categoryDistribution);
        summary.put("historicalCategoryDistribution", historicalByCategory);
        summary.put("riskLevelDistribution", riskDistribution);
        summary.put("generatedAt", Instant.now().toString());
        return summary;
    }

    public byte[] exportPredictionsCsv() {
        List<DisasterPrediction> predictions = predictionRepository.findTop50ByOrderByPredictedAtDesc();
        StringBuilder sb = new StringBuilder();
        sb.append("ID,Location,State,Category,RiskLevel,RiskScore,Confidence,Simulated,Model,DataSource,PredictedAt\n");
        for (DisasterPrediction p : predictions) {
            sb.append(p.getId()).append(',')
              .append(escapeCsv(p.getLocation().getName())).append(',')
              .append(escapeCsv(p.getLocation().getState())).append(',')
              .append(p.getDisasterCategory()).append(',')
              .append(p.getRiskLevel()).append(',')
              .append(p.getRiskScore()).append(',')
              .append(p.getConfidenceScore() != null ? p.getConfidenceScore() : "N/A").append(',')
              .append(p.isSimulated()).append(',')
              .append(escapeCsv(p.getModelName())).append(',')
              .append(escapeCsv(p.getDataSource())).append(',')
              .append(p.getPredictedAt()).append('\n');
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    public byte[] exportPredictionsPdf() {
        List<DisasterPrediction> predictions = predictionRepository.findTop50ByOrderByPredictedAtDesc();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document doc = new Document(PageSize.A4.rotate());
        PdfWriter.getInstance(doc, out);
        doc.open();

        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, new Color(15, 23, 42));
        Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.DARK_GRAY);
        doc.add(new Paragraph("AEGIS AI - Disaster Risk Assessment & Analytics Report", titleFont));
        doc.add(new Paragraph("Generated at: " + Instant.now() + " | Total Stored Predictions: " + predictions.size(), subFont));
        doc.add(new Paragraph("Note: AI-generated risk estimates are for decision support; follow official IMD/NDMA advisories.", subFont));
        doc.add(Chunk.NEWLINE);

        PdfPTable table = new PdfPTable(7);
        table.setWidthPercentage(100);
        String[] headers = {"ID", "Location", "Category", "Risk Level", "Score", "Model", "Predicted At"};
        Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.WHITE);
        for (String h : headers) {
            PdfPCell cell = new PdfPCell(new Phrase(h, headerFont));
            cell.setBackgroundColor(new Color(30, 58, 138));
            cell.setPadding(6);
            table.addCell(cell);
        }

        Font cellFont = FontFactory.getFont(FontFactory.HELVETICA, 9);
        for (DisasterPrediction p : predictions) {
            table.addCell(new Phrase(String.valueOf(p.getId()), cellFont));
            table.addCell(new Phrase(p.getLocation().getName() + ", " + p.getLocation().getState(), cellFont));
            table.addCell(new Phrase(p.getDisasterCategory(), cellFont));
            table.addCell(new Phrase(p.getRiskLevel(), cellFont));
            table.addCell(new Phrase(String.format("%.2f", p.getRiskScore()), cellFont));
            table.addCell(new Phrase(p.getModelName(), cellFont));
            table.addCell(new Phrase(p.getPredictedAt().toString(), cellFont));
        }

        doc.add(table);
        doc.close();
        return out.toByteArray();
    }

    private String escapeCsv(String val) {
        if (val == null) return "";
        if (val.contains(",") || val.contains("\"")) {
            return "\"" + val.replace("\"", "\"\"") + "\"";
        }
        return val;
    }
}
