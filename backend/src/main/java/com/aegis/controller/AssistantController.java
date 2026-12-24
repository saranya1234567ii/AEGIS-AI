package com.aegis.controller;

import com.aegis.service.AssistantService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@RestController
@RequestMapping("/api/assistant")
public class AssistantController {

    private final AssistantService assistantService;
    private record RateWindow(long startMs, AtomicInteger count) {}
    private final Map<String, RateWindow> rateWindows = new ConcurrentHashMap<>();

    public AssistantController(AssistantService assistantService) {
        this.assistantService = assistantService;
    }

    public record ChatRequest(
            @NotBlank @Size(max = 1000) String message,
            List<Map<String, String>> history
    ) {}

    @PostMapping("/chat")
    public ResponseEntity<Map<String, Object>> chat(@RequestBody @Valid ChatRequest req, HttpServletRequest httpReq) {
        String ip = httpReq.getRemoteAddr();
        long now = System.currentTimeMillis();
        RateWindow w = rateWindows.compute(ip, (k, existing) -> {
            if (existing == null || now - existing.startMs() > 60_000L) {
                return new RateWindow(now, new AtomicInteger(1));
            }
            existing.count().incrementAndGet();
            return existing;
        });

        if (w.count().get() > 25) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "Assistant rate limit exceeded. Please wait a minute."));
        }

        return ResponseEntity.ok(assistantService.chat(req.message(), req.history()));
    }
}
