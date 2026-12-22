package com.expensetracker.backend.dao;

import com.expensetracker.backend.model.Category;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class CategoryDAO {

    private final JdbcTemplate jdbcTemplate;

    public CategoryDAO(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // Maps a PostgreSQL row into a Java Category object
    private final RowMapper<Category> categoryRowMapper = (rs, rowNum) -> {
        Category category = new Category();
        category.setCategoryId(rs.getInt("category_id"));
        category.setUserId(rs.getInt("user_id"));
        category.setName(rs.getString("name"));
        category.setMonthlyBudget(rs.getBigDecimal("monthly_budget"));
        return category;
    };

    // 1. Get all budget categories for a specific user
    public List<Category> getCategoriesByUserId(int userId) {
        String sql = "SELECT * FROM categories WHERE user_id = ? ORDER BY category_id ASC";
        return jdbcTemplate.query(sql, categoryRowMapper, userId);
    }

    // 2. Add a new budget category
    public int addCategory(Category category) {
        String sql = "INSERT INTO categories (user_id, name, monthly_budget) VALUES (?, ?, ?)";
        return jdbcTemplate.update(
                sql,
                category.getUserId(),
                category.getName(),
                category.getMonthlyBudget()
        );
    }

    // 3. Delete a category by ID
    public int deleteCategory(int categoryId) {
        String sql = "DELETE FROM categories WHERE category_id = ?";
        return jdbcTemplate.update(sql, categoryId);
    }
}