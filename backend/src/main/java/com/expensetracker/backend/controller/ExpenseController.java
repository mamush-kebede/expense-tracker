package com.expensetracker.backend.controller;

import com.expensetracker.backend.dao.ExpenseDAO;
import com.expensetracker.backend.model.Expense;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@CrossOrigin(origins = "http://localhost:5173") // Allows React (Vite) to connect later
public class ExpenseController {

    private final ExpenseDAO expenseDAO;

    public ExpenseController(ExpenseDAO expenseDAO) {
        this.expenseDAO = expenseDAO;
    }

    // GET all expenses for a user: http://localhost:8080/api/expenses/user/1
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Expense>> getExpensesByUser(@PathVariable int userId) {
        List<Expense> expenses = expenseDAO.getExpensesByUserId(userId);
        return ResponseEntity.ok(expenses);
    }

    // POST a new expense: http://localhost:8080/api/expenses
    @PostMapping
    public ResponseEntity<String> createExpense(@RequestBody Expense expense) {
        if (expense.getAmount() == null || expense.getAmount().doubleValue() <= 0) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Amount must be greater than zero");
        }

        int rowsAffected = expenseDAO.addExpense(expense);
        if (rowsAffected > 0) {
            return ResponseEntity.status(HttpStatus.CREATED).body("Expense added successfully");
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Failed to add expense");
    }

    // DELETE an expense: http://localhost:8080/api/expenses/1
    @DeleteMapping("/{expenseId}")
    public ResponseEntity<String> deleteExpense(@PathVariable int expenseId) {
        int rowsAffected = expenseDAO.deleteExpense(expenseId);
        if (rowsAffected > 0) {
            return ResponseEntity.ok("Expense deleted successfully");
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Expense not found");
    }

    // PUT (update) an existing expense: http://localhost:8080/api/expenses/1
    @PutMapping("/{expenseId}")
    public ResponseEntity<String> updateExpense(@PathVariable int expenseId, @RequestBody Expense expense) {
        if (expense.getAmount() == null || expense.getAmount().doubleValue() <= 0) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Amount must be greater than zero");
        }

        expense.setExpenseId(expenseId);
        int rowsAffected = expenseDAO.updateExpense(expense);
        if (rowsAffected > 0) {
            return ResponseEntity.ok("Expense updated successfully");
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Expense not found");
    }
}