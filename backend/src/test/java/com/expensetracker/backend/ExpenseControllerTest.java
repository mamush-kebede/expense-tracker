package com.expensetracker.backend;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ExpenseControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private int testUserId;
    private int testCategoryId;

    @BeforeEach
    void setUpTestUserAndCategory() {
        testUserId = jdbcTemplate.queryForObject(
                "INSERT INTO users (username, email, password_hash) VALUES ('junit_exp_user', 'junit_exp@example.com', 'hashed') RETURNING user_id",
                Integer.class
        );

        testCategoryId = jdbcTemplate.queryForObject(
                "SELECT category_id FROM categories LIMIT 1",
                Integer.class
        );
    }

    @Test
    void createAndFetchExpense_ValidInput_Returns201AndAppearsInList() throws Exception {
        String expenseJson = """
                {
                  "userId": %d,
                  "categoryId": %d,
                  "amount": 24.50,
                  "description": "Chipotle Lunch",
                  "expenseDate": "2026-12-25"
                }
                """.formatted(testUserId, testCategoryId);

        mockMvc.perform(post("/api/expenses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(expenseJson))
                .andExpect(status().isCreated())
                .andExpect(content().string("Expense added successfully"));

        mockMvc.perform(get("/api/expenses/user/" + testUserId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].description", hasItem("Chipotle Lunch")));
    }

    @Test
    void createExpense_NegativeOrZeroAmount_Returns400() throws Exception {
        String negativeExpenseJson = """
                {
                  "userId": %d,
                  "categoryId": %d,
                  "amount": -15.00,
                  "description": "Invalid Negative Expense",
                  "expenseDate": "2026-12-25"
                }
                """.formatted(testUserId, testCategoryId);

        mockMvc.perform(post("/api/expenses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(negativeExpenseJson))
                .andExpect(status().isBadRequest())
                .andExpect(content().string("Amount must be greater than zero"));
    }

    @Test
    void deleteExpense_NonExistentId_Returns404() throws Exception {
        mockMvc.perform(delete("/api/expenses/99999999"))
                .andExpect(status().isNotFound())
                .andExpect(content().string("Expense not found"));
    }
}