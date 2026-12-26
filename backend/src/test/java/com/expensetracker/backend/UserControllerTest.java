package com.expensetracker.backend;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional // Rolls back PostgreSQL changes after each test
class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void registerUser_ValidInput_Returns201() throws Exception {
        String body = """
                {
                  "username": "junit_user_1",
                  "email": "junit_user_1@example.com",
                  "passwordHash": "pass1234"
                }
                """;

        mockMvc.perform(post("/api/users/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated());
    }

    @Test
    void loginUser_WrongPassword_Returns401() throws Exception {
        String registerBody = """
                {
                  "username": "junit_login_user",
                  "email": "junit_login_user@example.com",
                  "passwordHash": "correctpass"
                }
                """;

        mockMvc.perform(post("/api/users/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerBody))
                .andExpect(status().isCreated());

        String badLoginBody = """
                {
                  "username": "junit_login_user",
                  "email": "junit_login_user@example.com",
                  "passwordHash": "wrongpass"
                }
                """;

        mockMvc.perform(post("/api/users/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(badLoginBody))
                .andExpect(status().isUnauthorized());
    }
}