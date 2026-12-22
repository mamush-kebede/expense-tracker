# Personal Expense & Budget Tracker

A full-stack personal finance and monthly budgeting web application built with **Java (Spring Boot)**, **PostgreSQL**, and **React (Vite + Recharts)**.

## Features
- **Multi-User Authentication:** Secure user registration and login with `BCrypt` password hashing and automatic starter budget category seeding.
- **Monthly Budget Tracking:** Create custom budget categories with monthly limits, real-time progress bars, and over-budget visual alerts.
- **Full Expense CRUD:** Add, edit, and delete transactions with category assignments and dates.
- **Interactive Analytics:** Month/year filtering paired with Recharts pie and bar charts comparing budgeted limits vs. actual spending.
- **Search & CSV Export:** Filter transactions by keyword or category and download monthly reports as `.csv` files.

## Tech Stack
- **Frontend:** React, Vite, Recharts, CSS3
- **Backend:** Java, Spring Boot, Spring JDBC (`JdbcTemplate`), Spring Security Crypto (`BCrypt`)
- **Database:** PostgreSQL

## Local Setup

### 1. Database Setup
1. Create a PostgreSQL database named `expense_tracker_db`.
2. Copy `backend/src/main/resources/application.properties.example` to `application.properties` and enter your PostgreSQL username and password.

### 2. Run the Backend
```bash
cd backend
./mvnw spring-boot:run
```
*(Spring Boot automatically executes `schema.sql` and `data.sql` on startup at `http://localhost:8080`).*

### 3. Run the Frontend
```bash
cd frontend
npm install
npm run dev
```
*(Open `http://localhost:5173` in your browser).*
📖 **[Read Full SDLC & Architecture Documentation](SDLC_DOCUMENTATION.md)**