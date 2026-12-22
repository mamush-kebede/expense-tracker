package com.expensetracker.backend.controller;

import com.expensetracker.backend.dao.CategoryDAO;
import com.expensetracker.backend.model.Category;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "http://localhost:5173") // Allows React (Vite) to connect
public class CategoryController {

    private final CategoryDAO categoryDAO;

    public CategoryController(CategoryDAO categoryDAO) {
        this.categoryDAO = categoryDAO;
    }

    // GET all categories for a user: http://localhost:8080/api/categories/user/1
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Category>> getCategoriesByUser(@PathVariable int userId) {
        List<Category> categories = categoryDAO.getCategoriesByUserId(userId);
        return ResponseEntity.ok(categories);
    }

    // POST a new category: http://localhost:8080/api/categories
    @PostMapping
    public ResponseEntity<String> createCategory(@RequestBody Category category) {
        int rowsAffected = categoryDAO.addCategory(category);
        if (rowsAffected > 0) {
            return ResponseEntity.status(HttpStatus.CREATED).body("Category created successfully");
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Failed to create category");
    }

    // DELETE a category: http://localhost:8080/api/categories/1
    @DeleteMapping("/{categoryId}")
    public ResponseEntity<String> deleteCategory(@PathVariable int categoryId) {
        int rowsAffected = categoryDAO.deleteCategory(categoryId);
        if (rowsAffected > 0) {
            return ResponseEntity.ok("Category deleted successfully");
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Category not found");
    }
}