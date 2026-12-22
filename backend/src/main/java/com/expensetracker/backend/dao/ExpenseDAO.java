package com.expensetracker.backend.dao;

import com.expensetracker.backend.model.Expense;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class ExpenseDAO {

    private final JdbcTemplate jdbcTemplate;

    public ExpenseDAO(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // Maps a PostgreSQL row into a Java Expense object
    private final RowMapper<Expense> expenseRowMapper = (rs, rowNum) -> {
        Expense expense = new Expense();
        expense.setExpenseId(rs.getInt("expense_id"));
        expense.setUserId(rs.getInt("user_id"));
        expense.setCategoryId(rs.getInt("category_id"));
        expense.setAmount(rs.getBigDecimal("amount"));
        expense.setDescription(rs.getString("description"));
        expense.setExpenseDate(rs.getDate("expense_date").toLocalDate());
        return expense;
    };

    // 1. Save a new expense to PostgreSQL
    public int addExpense(Expense expense) {
        String sql = "INSERT INTO expenses (user_id, category_id, amount, description, expense_date) VALUES (?, ?, ?, ?, ?)";
        return jdbcTemplate.update(
                sql,
                expense.getUserId(),
                expense.getCategoryId(),
                expense.getAmount(),
                expense.getDescription(),
                expense.getExpenseDate()
        );
    }

    // 2. Get all expenses for a specific user
    public List<Expense> getExpensesByUserId(int userId) {
        String sql = "SELECT * FROM expenses WHERE user_id = ? ORDER BY expense_date DESC";
        return jdbcTemplate.query(sql, expenseRowMapper, userId);
    }

    // 3. Delete an expense by ID
    public int deleteExpense(int expenseId) {
        String sql = "DELETE FROM expenses WHERE expense_id = ?";
        return jdbcTemplate.update(sql, expenseId);
    }
        // 4. Update an existing expense
    public int updateExpense(Expense expense) {
        String sql = "UPDATE expenses SET category_id = ?, amount = ?, description = ?, expense_date = ? WHERE expense_id = ?";
        return jdbcTemplate.update(
                sql,
                expense.getCategoryId(),
                expense.getAmount(),
                expense.getDescription(),
                expense.getExpenseDate(),
                expense.getExpenseId()
        );
    }
}
