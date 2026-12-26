
Personal Expense & Budget Tracker

A full-stack personal finance and monthly budgeting web application built with Java (Spring Boot), PostgreSQL, React (Vite + Recharts), and the Google Gemini API.

Features

• AI Natural-Language Expense Parser (Smart Fill): Converts plain-English inputs (e.g., "Spent $18.50 at Chipotle yesterday") into structured JSON (description, amount, categoryName, and ISO date) via Spring Boot RestClient (POST /api/ai/parse-expense) to auto-fill expense forms for human verification.
• AI Monthly Budget Coach: Evaluates your selected month's total budget, spending pace, category balances, and recent transactions on demand (POST /api/ai/budget-coach), returning a status indicator (on_track, warning, or over_budget), headline summary, and three actionable saving tips.
• Resilient 3-Model Gemini Failover: Routes AI requests through callGeminiWithFallback() (gemini-2.5-flash-lite -> gemini-2.5-flash -> gemini-3.5-flash-lite) with automatic retry backoff on 503 / 429 API spikes.
• SaaS Landing Page & Multi-User Authentication: Public landing page with dedicated Log In and Get Started modal flows, BCrypt password hashing, password reset token support, automatic starter budget category seeding, and sessionStorage session isolation.
• Monthly Budget Tracking: Create custom budget categories with monthly limits, real-time KPI summary cards, progress bars, and over-budget visual alerts.
• Full Expense CRUD: Add, edit, and delete transactions with category assignments and dates.
• Interactive Analytics: Month/year filtering paired with Recharts donut and bar charts comparing budgeted limits vs. actual spending.
• Search & CSV Export: Filter transactions by keyword or category and download monthly reports as .csv files.

System & AI Architecture

Hide Code
Download diagram SVG
FLOWCHART
flowchart LR
    subgraph Client["React Frontend (Vite - Port 5173)"]
        Landing["SaaS Landing Page &<br/>Login / Register Modal"]
        QA["AI Quick-Add Bar<br/>(Smart Fill)"]
        BC["AI Budget Coach Card<br/>(Analyze My Spending)"]
        Dash["KPI Strip, Recharts &<br/>Expense Table"]
    end

    subgraph Server["Spring Boot Backend (Port 8080)"]
        AuthCtrl["UserController<br/>(/api/users/*)"]
        FinCtrl["Category & Expense Controllers<br/>(/api/categories, /api/expenses)"]
        AICtrl["AiController<br/>(/api/ai/parse-expense & /budget-coach)"]
        Fallback["callGeminiWithFallback()<br/>3-Model Failover + JSON Mode"]
        Env["GEMINI_API_KEY<br/>(Server Environment Variable)"]
    end

    subgraph GoogleAI["Google AI Studio API"]
        M1["1. gemini-2.5-flash-lite"]
        M2["2. gemini-2.5-flash"]
        M3["3. gemini-3.5-flash-lite"]
    end

    DB[("PostgreSQL Database")]

    Landing --> AuthCtrl
    Dash --> FinCtrl
    AuthCtrl --> DB
    FinCtrl --> DB

    QA -->|"POST text + categories"| AICtrl
    BC -->|"POST monthly budgets + expenses"| AICtrl
    Env -.->|"@Value injection"| AICtrl
    AICtrl --> Fallback
    Fallback --> M1
    M1 -.->|"On 503 / 429 Retry"| M2
    M2 -.->|"On 503 / 429 Retry"| M3
    Fallback -->|"Structured JSON"| Dash
Use code with caution.

Tech Stack

• Frontend: React, Vite, Recharts, CSS3 (Modern Slate Navy & Sapphire Fintech Theme)
• Backend: Java, Spring Boot, Spring JDBC (JdbcTemplate), Spring Security Crypto (BCrypt), Spring RestClient, JUnit 5, MockMvc
• AI Integration: Google Gemini API (gemini-2.5-flash-lite, gemini-2.5-flash, gemini-3.5-flash-lite)
• Database: PostgreSQL

Local Setup


1. Database & Environment Setup

1. Create a PostgreSQL database named expense_tracker_db.
2. Copy backend/src/main/resources/application.properties.example to backend/src/main/resources/application.properties and enter your PostgreSQL username and password.
3. Obtain a free API key from Google AI Studio and set it as an environment variable before starting the backend:
	• Windows (PowerShell - Current Session):powershell
$env:GEMINI_API_KEY="your_gemini_api_key_here"
Use code with caution.
	• Windows (PowerShell - Permanent User Variable):powershell
[System.Environment]::SetEnvironmentVariable('GEMINI_API_KEY', 'your_gemini_api_key_here', 'User')
Use code with caution.
	• macOS / Linux:bash
export GEMINI_API_KEY="your_gemini_api_key_here"
Use code with caution.

2. Run the Backend

bash
cd backend
./mvnw spring-boot:run
Use code with caution.
(Spring Boot automatically executes schema.sql and data.sql on startup at http://localhost:8080).

3. Run the Frontend

bash
cd frontend
npm install
npm run dev
Use code with caution.
(Open http://localhost:5173 in your browser).

4. Run Automated Backend Tests

The backend includes an automated JUnit 5 and MockMvc integration test suite (6 tests total) that verifies REST API status codes, BCrypt authentication, input validation, and PostgreSQL persistence using @Transactional rollback isolation:
bash
cd backend
mvn test
Use code with caution.
• BackendApplicationTests (1 test): Verifies Spring Boot application context startup and PostgreSQL connection pooling.
• UserControllerTest (2 tests): Tests POST /api/users/register (201 Created with BCrypt password hashing) and POST /api/users/login (401 Unauthorized on invalid credentials).
• ExpenseControllerTest (3 tests): Tests POST /api/expenses (201 Created), GET /api/expenses/user/{userId} (200 OK), server-side rejection of non-positive amounts (400 Bad Request), and DELETE /api/expenses/{expenseId} (404 Not Found on missing records).
📖 Read Full SDLC & Architecture Documentation