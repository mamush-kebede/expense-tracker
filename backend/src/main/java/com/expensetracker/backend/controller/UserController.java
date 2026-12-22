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
import java.util.Map;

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

    private void createDefaultCategory(int userId, String name, BigDecimal budget) {
        Category cat = new Category();
        cat.setUserId(userId);
        cat.setName(name);
        cat.setMonthlyBudget(budget);
        categoryDAO.addCategory(cat);
    }
}