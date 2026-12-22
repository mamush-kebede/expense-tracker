package com.expensetracker.backend.controller;

import com.expensetracker.backend.dao.CategoryDAO;
import com.expensetracker.backend.dao.UserDAO;
import com.expensetracker.backend.model.Category;
import com.expensetracker.backend.model.User;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    private final UserDAO userDAO;
    private final CategoryDAO categoryDAO;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public UserController(UserDAO userDAO, CategoryDAO categoryDAO) {
        this.userDAO = userDAO;
        this.categoryDAO = categoryDAO;
    }

    // POST /api/users/register
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        if (userDAO.findByEmail(user.getEmail()) != null) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Email is already registered");
        }

        // Hash the plain-text password before saving to PostgreSQL
        user.setPasswordHash(passwordEncoder.encode(user.getPasswordHash()));

        int rows = userDAO.registerUser(user);
        if (rows > 0) {
            User created = userDAO.findByEmail(user.getEmail());

            // Seed 3 starter budget categories for the new account
            createDefaultCategory(created.getUserId(), "Food & Dining", new BigDecimal("500.00"));
            createDefaultCategory(created.getUserId(), "Rent & Utilities", new BigDecimal("1500.00"));
            createDefaultCategory(created.getUserId(), "Transportation", new BigDecimal("200.00"));

            created.setPasswordHash(null); // Never send hash back to React
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Registration failed");
    }

    // POST /api/users/login
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String rawPassword = credentials.get("password");

        User existing = userDAO.findByEmail(email);
        if (existing != null && passwordEncoder.matches(rawPassword, existing.getPasswordHash())) {
            existing.setPasswordHash(null); // Never send hash back to React
            return ResponseEntity.ok(existing);
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password");
    }

    // POST /api/users/forgot-password
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body("Email is required");
        }

        User existing = userDAO.findByEmail(email.trim());
        if (existing == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("No account found with that email");
        }

        String resetToken = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        userDAO.saveResetToken(email.trim(), resetToken, LocalDateTime.now().plusMinutes(15));

        return ResponseEntity.ok(Map.of(
            "message", "Reset code generated! Valid for 15 minutes.",
            "resetToken", resetToken
        ));
    }

    // POST /api/users/reset-password
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("newPassword");

        if (token == null || newPassword == null || newPassword.length() < 4) {
            return ResponseEntity.badRequest().body("Valid reset code and password (min 4 chars) are required");
        }

        String hashedPassword = passwordEncoder.encode(newPassword);
        boolean updated = userDAO.resetPasswordWithToken(token.trim(), hashedPassword);

        if (!updated) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid or expired reset code");
        }

        return ResponseEntity.ok("Password updated successfully! You can now sign in.");
    }

    private void createDefaultCategory(int userId, String name, BigDecimal budget) {
        Category cat = new Category();
        cat.setUserId(userId);
        cat.setName(name);
        cat.setMonthlyBudget(budget);
        categoryDAO.addCategory(cat);
    }
}