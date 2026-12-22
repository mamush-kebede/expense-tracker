package com.expensetracker.backend.model;

import java.math.BigDecimal;

public class Category {
    private int categoryId;
    private int userId;
    private String name;
    private BigDecimal monthlyBudget;

    // Default Constructor
    public Category() {}

    // Getters and Setters
    public int getCategoryId() { return categoryId; }
    public void setCategoryId(int categoryId) { this.categoryId = categoryId; }

    public int getUserId() { return userId; }
    public void setUserId(int userId) { this.userId = userId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public BigDecimal getMonthlyBudget() { return monthlyBudget; }
    public void setMonthlyBudget(BigDecimal monthlyBudget) { this.monthlyBudget = monthlyBudget; }
}