package com.expensetracker.backend.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.json.JsonParserFactory;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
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

    private static final List<String> GEMINI_MODELS = List.of(
            "gemini-2.5-flash-lite",
            "gemini-2.5-flash",
            "gemini-3.5-flash-lite"
    );

    @SuppressWarnings("unchecked")
    private Map<String, Object> callGeminiWithFallback(String prompt) {
        Map<String, Object> requestBody = Map.of(
                "contents", List.of(Map.of("role", "user", "parts", List.of(Map.of("text", prompt)))),
                "generationConfig", Map.of("responseMimeType", "application/json")
        );

        Exception lastException = null;

        for (int i = 0; i < GEMINI_MODELS.size(); i++) {
            String model = GEMINI_MODELS.get(i);
            try {
                var uri = UriComponentsBuilder.newInstance()
                        .scheme("https")
                        .host("generativelanguage.googleapis.com")
                        .path("/v1beta/models/" + model + ":generateContent")
                        .queryParam("key", geminiApiKey.trim())
                        .build()
                        .toUri();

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

                return JsonParserFactory.getJsonParser().parseMap(aiJsonText);

            } catch (HttpServerErrorException | HttpClientErrorException e) {
                lastException = e;
                if (i < GEMINI_MODELS.size() - 1) {
                    try {
                        Thread.sleep(1000);
                    } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                    }
                }
            }
        }

        throw new RuntimeException("AI service is temporarily busy across all models. Please try again in a few seconds.", lastException);
    }

    @PostMapping("/parse-expense")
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
            return ResponseEntity.ok(callGeminiWithFallback(prompt));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(503).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/budget-coach")
    public ResponseEntity<?> getBudgetCoachInsights(@RequestBody Map<String, Object> payload) {
        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            return ResponseEntity.status(500).body(Map.of("error", "GEMINI_API_KEY is not configured."));
        }

        String month = String.valueOf(payload.getOrDefault("month", "this month"));
        Object budgets = payload.getOrDefault("budgets", List.of());
        Object expenses = payload.getOrDefault("expenses", List.of());
        Object totalBudget = payload.getOrDefault("totalBudget", 0);
        Object totalSpent = payload.getOrDefault("totalSpent", 0);

        String prompt = """
                You are a practical, encouraging personal finance coach.
                Analyze this user's spending for %s:
                - Total Monthly Budget: $%s
                - Total Spent So Far: $%s
                - Category Budgets & Spending: %s
                - Recent Expenses: %s

                Provide a concise, actionable financial review in raw valid JSON with this exact structure:
                {
                  "headline": "One short encouraging or cautionary summary sentence",
                  "insights": [
                    "Specific observation 1 referencing their actual categories or amounts",
                    "Specific observation 2 about spending pace or top expense drivers",
                    "One concrete, realistic tip to save money next week"
                  ],
                  "status": "on_track | warning | over_budget"
                }
                """.formatted(month, totalBudget, totalSpent, budgets, expenses);

        try {
            return ResponseEntity.ok(callGeminiWithFallback(prompt));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(503).body(Map.of("error", e.getMessage()));
        }
    }
}