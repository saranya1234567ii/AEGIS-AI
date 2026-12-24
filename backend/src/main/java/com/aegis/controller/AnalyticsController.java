package com.aegis.controller;

import com.aegis.entity.HistoricalDisaster;
import com.aegis.repository.HistoricalDisasterRepository;
import com.aegis.service.AnalyticsReportService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsReportService reportService;
    private final HistoricalDisasterRepository historicalRepository;

    public AnalyticsController(AnalyticsReportService reportService, HistoricalDisasterRepository historicalRepository) {
        this.reportService = reportService;
        this.historicalRepository = historicalRepository;
    }

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        return reportService.getDashboardSummary();
    }

    @GetMapping("/historical")
    public List<HistoricalDisaster> historical(@RequestParam(required = false) String category) {
        if (category != null && !category.isBlank()) {
            return historicalRepository.findByDisasterCategoryIgnoreCaseOrderByEventDateDesc(category);
        }
        return historicalRepository.findAllByOrderByEventDateDesc();
    }

    @GetMapping("/reports/csv")
    public ResponseEntity<byte[]> exportCsv() {
        byte[] csv = reportService.exportPredictionsCsv();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=aegis-disaster-predictions.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv);
    }

    @GetMapping("/reports/pdf")
    public ResponseEntity<byte[]> exportPdf() {
        byte[] pdf = reportService.exportPredictionsPdf();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=aegis-disaster-report.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}
