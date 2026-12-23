package com.expensetracker.backend.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.json.JsonParserFactory;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*")
public class AiController {

    @Value("${gemini.api.key:}")
    private String geminiApiKey;

    private final RestClient restClient = RestClient.create();

    @PostMapping("/parse-expense")
    @SuppressWarnings("unchecked")
    public ResponseEntity<?> parseExpense(@RequestBody Map<String, Object> payload) {
        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            return ResponseEntity.status(500).body(Map.of("error", "GEMINI_API_KEY is not configured."));
        }

        String text = String.valueOf(payload.getOrDefault("text", "")).trim();
        if (text.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Expense text is required."));
        }

        Object rawCategories = payload.get("categories");
        String categoryList = (rawCategories instanceof List<?> list && !list.isEmpty())
                ? list.toString()
                : "[Food, Transportation, Housing, Utilities, Entertainment, Shopping, Health, Other]";

        String prompt = """
                Extract expense details from this sentence: "%s".
                Today's date is %s.
                Available categories: %s.

                Respond ONLY with raw valid JSON in this exact format:
                {
                  "description": "short merchant or item name",
                  "amount": 12.50,
                  "categoryName": "best matching category from Available categories",
                  "date": "YYYY-MM-DD"
                }
                """.formatted(text, LocalDate.now(), categoryList);

        try {
            var uri = UriComponentsBuilder.newInstance()
                    .scheme("https")
                    .host("generativelanguage.googleapis.com")
                   .path("/v1beta/models/gemini-3.5-flash-lite:generateContent")
                    .queryParam("key", geminiApiKey.trim())
                    .build()
                    .toUri();

            Map<String, Object> requestBody = Map.of(
                    "contents", List.of(Map.of("role", "user", "parts", List.of(Map.of("text", prompt)))),
                    "generationConfig", Map.of("responseMimeType", "application/json")
            );

            Map<String, Object> response = restClient.post()
                    .uri(uri)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});

            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
            String aiJsonText = String.valueOf(parts.get(0).get("text"))
                    .replaceAll("```json", "")
                    .replaceAll("```", "")
                    .trim();

            Map<String, Object> parsedExpense = JsonParserFactory.getJsonParser().parseMap(aiJsonText);
            return ResponseEntity.ok(parsedExpense);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", "Failed to parse expense: " + e.getMessage()));
        }
    }
}