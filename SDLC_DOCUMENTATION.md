# Software Development Life Cycle (SDLC) Documentation
## Project Title: Personal Expense & Budget Tracker

---

## 1. Introduction & Background
Managing personal finances effectively requires clear visibility into recurring expenses, monthly budget limits, and category-level spending habits. Many individuals rely on manual spreadsheets or disconnected notes, making it difficult to track real-time budget consumption or identify overspending before the end of the month.

The **Personal Expense & Budget Tracker** is a full-stack web application developed using **Java (Spring Boot)**, **PostgreSQL**, **React**, and the **Google Gemini API** to centralize expense logging, automate natural-language expense entry, track monthly budgets, and provide visual spending analytics for individual users.

---

## 2. Problem Statement
Existing manual expense-tracking methods suffer from three primary limitations:
1. **Lack of Real-Time Budget Feedback:** Users often realize they have exceeded their monthly spending limits only after reviewing end-of-month bank statements.
2. **Fragmented Data & Poor Visualization:** Raw lists of transactions fail to highlight which spending categories consume the largest share of monthly income.
3. **Friction in Manual Data Entry & Multi-User Isolation:** Local spreadsheets require tedious multi-field entry for every purchase and lack secure user authentication, relational integrity, and easy filtering/exporting capabilities across time periods.

---

## 3. Project Objectives

### 3.1 General Objective
To design, develop, test, and deploy a secure, AI-assisted multi-user full-stack web application that enables individuals to record daily expenses effortlessly, manage monthly category budgets, and analyze personal spending patterns in real time.

### 3.2 Specific Objectives
1. **Relational Data Modeling:** To design and implement a normalized PostgreSQL database schema (`users`, `categories`, `expenses`) that enforces data integrity through primary keys, foreign keys, and cascading rules.
2. **RESTful Backend & AI Integration:** To build a modular backend API using Java and Spring Boot (`Model-DAO-Controller` architecture) with parameterized SQL queries (`JdbcTemplate`) for CRUD operations and Spring `RestClient` integration with the **Google Gemini API (`gemini-3.5-flash-lite`)** for natural-language expense parsing.
3. **User Authentication & Security:** To implement secure user registration and login endpoints utilizing `BCrypt` password hashing and externalized environment variables (`GEMINI_API_KEY`) so each user's financial records and API credentials remain private and secure.
4. **Budget Tracking & Over-Budget Alerts:** To enable users to create custom spending categories with monthly limits and receive immediate visual progress indicators when spending approaches or exceeds those limits.
5. **Interactive Data Visualization & Reporting:** To develop a responsive React user interface featuring month/year filtering, Recharts donut and bar visualizations, keyword/category search, and one-click `.csv` export functionality.

---

## 4. Scope of the Project

### 4.1 In-Scope Features
- User registration, login, and session persistence.
- Automated creation of default budget categories upon new account registration.
- **AI Natural-Language Expense Parser:** Converts plain-English descriptions (e.g., *"Spent $24.50 on lunch at Chipotle yesterday"*) into structured JSON (`description`, `amount`, `categoryName`, and ISO date) to auto-fill expense forms.
- Custom category creation and deletion with monthly dollar limits.
- Full CRUD operations (Add, View, Edit, Delete) for financial expenses.
- Monthly filtering (`YYYY-MM`), keyword search, category filtering, and CSV report downloads.
- Visual analytics comparing budgeted targets against actual monthly expenditure.

### 4.2 Out-of-Scope Features (Future Phase)
- Direct bank account syncing via third-party financial APIs (e.g., Plaid).
- Multimodal OCR receipt photo scanning and automated recurring bill scheduling.
- Multi-currency exchange rate conversion.

---

## 5. System Requirements Specification (SRS)

### 5.1 Functional Requirements
- **FR-01 (Account Registration & Login):** The system shall allow new users to register with a unique username and email, encrypt passwords using `BCrypt`, and authenticate returning users.
- **FR-02 (Category & Budget Management):** Authenticated users shall be able to create spending categories with a designated `monthly_budget` and delete existing categories without losing historical expense amounts.
- **FR-03 (AI Natural-Language Expense Parsing):** The system shall accept free-form expense text alongside the user's active category list, invoke the Google Gemini API via `POST /api/ai/parse-expense`, and auto-populate the expense entry form with extracted fields.
- **FR-04 (Expense Recording & Modification):** Users shall be able to log new expenses (amount, category, description, date), edit existing entries, and delete entries.
- **FR-05 (Monthly Budget Calculation):** The system shall dynamically calculate total spent, remaining balance, and percentage utilized per category for any selected month and year.
- **FR-06 (Analytics & Export):** The system shall render category breakdown charts and allow users to filter expenses by search text or category and export visible records to a `.csv` file.

### 5.2 Non-Functional Requirements
- **NFR-01 (Security):** Passwords shall never be stored or transmitted back to the client in plain text; all SQL operations shall use parameterized queries to prevent SQL injection; third-party API keys (`GEMINI_API_KEY`) shall be injected via environment variables and excluded from version control.
- **NFR-02 (Usability & Accessibility):** The user interface shall use a low-glare color palette, clear visual hierarchy, loading indicators during AI requests, and responsive grid layouts across desktop and tablet screens.
- **NFR-03 (Maintainability):** The codebase shall follow separation of concerns across database (`schema.sql`), backend layers (`model`, `dao`, `controller`), and modular React UI components.
- **NFR-04 (Performance):** Local CRUD API responses and dashboard filter updates shall execute within sub-second latency, while AI parsing requests provide graceful fallback alerts on timeout or invalid input.

---

## 6. SDLC Methodology & Phase Breakdown

This project was executed following an **Iterative Incremental SDLC Model**, allowing each architectural layer to be built, verified, and integrated before adding AI capabilities and higher-level analytics:

### Phase 1: Requirement Analysis & Planning
- Defined core user stories (account creation, budget setup, AI-assisted and manual daily expense logging, monthly review).
- Selected the technology stack: **PostgreSQL** (relational storage), **Java + Spring Boot + `JdbcTemplate` + `RestClient`** (REST API & AI gateway), **Google Gemini API (`gemini-3.5-flash-lite`)** (NLP extraction), and **React + Vite + Recharts** (client UI).

### Phase 2: System & Database Design
- Designed the Entity-Relationship (ER) model with three normalized tables (`users`, `categories`, `expenses`).
- Established referential integrity rules (`ON DELETE CASCADE` for user deletion; `ON DELETE SET NULL` when a category is deleted so historical expenses are preserved as *Uncategorized*).
- Defined RESTful API endpoint contracts (`/api/users`, `/api/categories`, `/api/expenses`, and `/api/ai/parse-expense`).

### Phase 3: Implementation (Backend, AI Integration & Frontend)
- **Database Layer:** Authored `schema.sql` and `data.sql` for automated schema initialization.
- **Backend & AI Layer:** Implemented Java POJO models, `JdbcTemplate` DAO classes, `BCrypt` password hashing, and Spring `@RestController` endpoints (`UserController`, `CategoryController`, `ExpenseController`, and `AiController` using Spring `RestClient` with structured JSON schema prompting).
- **Frontend Layer:** Built modular React components (`Auth.jsx`, `SpendingCharts.jsx`, `BudgetCards.jsx`, `ExpenseTable.jsx`) with AI quick-add auto-fill state management, CSV generation, and a low-glare Stone & Sage stylesheet (`App.css`).

### Phase 4: Testing & Verification
- **API Unit & Integration Testing:** Verified all `GET`, `POST`, `PUT`, and `DELETE` endpoints including `/api/ai/parse-expense`, confirming HTTP status codes (`200`, `201`, `400`, `401`, `404`, `409`, `500`), Gemini JSON parsing, and database persistence in pgAdmin 4.
- **End-to-End UI Testing:** Tested multi-user sign-up isolation, AI natural-language form auto-filling (including relative dates and category matching), over-budget alert thresholds, month/year switching, search filtering, and `.csv` file exports across browser sessions.

### Phase 5: Deployment & Documentation
- Configured `.gitignore` and `application.properties.example` to protect sensitive database credentials and `GEMINI_API_KEY`.
- Created a one-click local launch script (`start-app.bat`) and published version-controlled source code and documentation to GitHub.

---

## 7. Test Cases Summary

| Test ID | Test Scenario | Input / Action | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-01** | User Registration | Submit new username, email, and password | User saved with `BCrypt` hash; 3 starter categories created; redirected to dashboard | **Passed** |
| **TC-02** | Duplicate Email Check | Register with an already existing email | Backend returns `409 Conflict` and UI displays error alert | **Passed** |
| **TC-03** | Create Budget Category | Enter category `Fitness` and limit `100.00` | New budget card appears with `$0.00 / $100.00` and `$100.00 remaining` | **Passed** |
| **TC-04** | Add & Edit Expense | Add `$120.00` expense under `Fitness`, then edit to `$85.00` | Budget card turns red when over `$100.00`, then updates to `$15.00 remaining` after edit | **Passed** |
| **TC-05** | Month Filter & Charts | Switch month picker from current month to prior month | Charts, budget totals, and expense table dynamically update to match selected `YYYY-MM` | **Passed** |
| **TC-06** | Search & CSV Export | Filter by keyword and click **Export CSV** | Downloads `expenses_YYYY-MM.csv` containing only the filtered rows | **Passed** |
| **TC-07** | AI Natural-Language Quick-Add | Enter *"Spent $24.50 on lunch at Chipotle today"* and click AI auto-fill | `POST /api/ai/parse-expense` returns `200 OK`; form auto-fills Description (`Lunch at Chipotle`), Amount (`24.50`), matching Category, and ISO Date | **Passed** |

---

## 8. System Design Diagrams

### 8.1 Use Case Diagram

```mermaid
flowchart LR
    Guest([Guest User])
    User([Authenticated User])
    Gemini([External System: Google Gemini API])

    subgraph System [Personal Expense & Budget Tracker System]
        UC1([Register Account])
        UC2([Log In / Authenticate])
        UC3([Create & Delete Budget Categories])
        UC4([Set Monthly Budget Limits])
        UC5([AI Quick-Add Expense via Natural Language])
        UC6([Add, Edit & Delete Expenses])
        UC7([Filter Expenses by Month, Category & Keyword])
        UC8([View Spending Analytics Donut & Bar Charts])
        UC9([Export Monthly Report to CSV])
        UC10([Log Out])
    end

    Guest --> UC1
    Guest --> UC2

    User --> UC3
    User --> UC4
    User --> UC5
    User --> UC6
    User --> UC7
    User --> UC8
    User --> UC9
    User --> UC10

    UC1 -.->|includes| UC4
    UC5 -.->|extends| UC6
    UC5 <-->|HTTPS / JSON| Gemini
```

### 8.2 Data Flow Diagram — Level 0 (Context Diagram)

```mermaid
flowchart LR
    User[External Entity: User]
    System((0.0 Personal Expense & Budget Tracker System))
    Gemini[External Entity: Google Gemini API]

    User -->|Registration / Login Credentials| System
    User -->|Category & Monthly Budget Details| System
    User -->|Natural-Language Expense Sentence| System
    User -->|Expense Details Amount, Date, Category| System
    User -->|Month, Search & Category Filters| System

    System -->|Authentication Status & User Profile| User
    System -->|Auto-Filled Expense Form Fields| User
    System -->|Budget Progress & Over-Budget Alerts| User
    System -->|Interactive Charts & Filtered Expense List| User
    System -->|Downloadable CSV Report .csv| User

    System -->|Structured Expense Prompt + Categories| Gemini
    Gemini -->|Extracted Expense JSON| System
```

### 8.3 Data Flow Diagram — Level 1

```mermaid
flowchart TD
    User[User]
    Gemini[Google Gemini API]

    P1((1.0 User Auth & Onboarding))
    P2((2.0 Manage Budget Categories))
    P3((3.0 Manage Expense Transactions))
    P4((4.0 Analytics, Filtering & CSV Export))
    P5((5.0 AI Expense Parser))

    D1[(D1: users)]
    D2[(D2: categories)]
    D3[(D3: expenses)]

    User -->|Credentials Username, Email, Password| P1
    P1 <-->|Verify / Store BCrypt Hash| D1
    P1 -->|Seed 3 Default Categories| D2
    P1 -->|User Session userId| User

    User -->|Create / Delete Category & Limit| P2
    P2 <-->|Read / Write Category Records| D2
    D2 -->|Category List & Limits| User

    User -->|Natural-Language Expense Text| P5
    D2 -->|User Category Names| P5
    P5 -->|JSON Extraction Prompt| Gemini
    Gemini -->|Parsed JSON Description, Amount, Category, Date| P5
    P5 -->|Auto-Filled Form Values| User

    User -->|Add / Edit / Delete Expense| P3
    P3 <-->|Insert / Update / Delete Records| D3
    D2 -->|Valid Category IDs| P3

    User -->|Selected Month, Search & Category Filter| P4
    D2 -->|Monthly Budget Targets| P4
    D3 -->|User Expense Records| P4
    P4 -->|Donut/Bar Charts & Budget Alerts| User
    P4 -->|Filtered CSV File .csv| User
```

### 8.4 Sequence Diagrams

#### Sequence 1: User Registration & Onboarding

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant React as React Frontend Auth.jsx
    participant Ctrl as UserController Spring Boot
    participant Sec as BCryptPasswordEncoder
    participant UDAO as UserDAO JdbcTemplate
    participant CDAO as CategoryDAO JdbcTemplate
    participant DB as PostgreSQL Database

    User->>React: Enter username, email, password & click Create Account
    React->>Ctrl: POST /api/users/register JSON payload
    Ctrl->>UDAO: findByEmail email
    UDAO->>DB: SELECT * FROM users WHERE email = ?
    DB-->>UDAO: null Email available
    UDAO-->>Ctrl: null

    Ctrl->>Sec: encode rawPassword
    Sec-->>Ctrl: hashedPassword

    Ctrl->>UDAO: registerUser user
    UDAO->>DB: INSERT INTO users username, email, password_hash
    DB-->>UDAO: 1 row affected
    UDAO-->>Ctrl: Success

    Ctrl->>UDAO: findByEmail email
    UDAO->>DB: SELECT * FROM users WHERE email = ?
    DB-->>UDAO: Created User user_id
    UDAO-->>Ctrl: User object

    loop Seed 3 Default Categories
        Ctrl->>CDAO: addCategory defaultCategory
        CDAO->>DB: INSERT INTO categories user_id, name, monthly_budget
        DB-->>CDAO: 1 row affected
    end

    Ctrl->>Ctrl: user.setPasswordHash null
    Ctrl-->>React: 201 Created User JSON without password
    React->>React: Save user in localStorage & switch to Dashboard
    React-->>User: Display Personal Expense & Budget Dashboard
```

#### Sequence 2: Add Expense & Live Dashboard Refresh

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant React as React Frontend App.jsx
    participant ECtrl as ExpenseController
    participant EDAO as ExpenseDAO JdbcTemplate
    participant CCtrl as CategoryController
    participant CDAO as CategoryDAO JdbcTemplate
    participant DB as PostgreSQL Database

    User->>React: Select category, enter amount, description, date & click Add Expense
    React->>ECtrl: POST /api/expenses Expense JSON
    ECtrl->>EDAO: addExpense expense
    EDAO->>DB: INSERT INTO expenses user_id, category_id, amount, description, expense_date
    DB-->>EDAO: 1 row affected
    EDAO-->>ECtrl: rowsAffected = 1
    ECtrl-->>React: 201 Created Expense added successfully

    par Refresh Categories & Expenses
        React->>CCtrl: GET /api/categories/user/userId
        CCtrl->>CDAO: getCategoriesByUserId userId
        CDAO->>DB: SELECT * FROM categories WHERE user_id = ?
        DB-->>CDAO: Category rows
        CDAO-->>CCtrl: List of Category
        CCtrl-->>React: 200 OK Categories JSON
    and
        React->>ECtrl: GET /api/expenses/user/userId
        ECtrl->>EDAO: getExpensesByUserId userId
        EDAO->>DB: SELECT * FROM expenses WHERE user_id = ? ORDER BY expense_date DESC
        DB-->>EDAO: Expense rows
        EDAO-->>ECtrl: List of Expense
        ECtrl-->>React: 200 OK Expenses JSON
    end

    React->>React: Recalculate monthly spent, progress bars & Recharts data
    React-->>User: Render updated budget cards, charts & expense table
```

#### Sequence 3: AI Natural-Language Expense Parsing & Auto-Fill

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant React as React Frontend App.jsx
    participant ACtrl as AiController Spring Boot
    participant Gemini as Google Gemini API

    User->>React: Enter "Spent $24.50 on lunch at Chipotle today" & click AI Quick-Add
    React->>ACtrl: POST /api/ai/parse-expense { text, categories }
    ACtrl->>ACtrl: Build prompt with LocalDate.now() & user categories
    ACtrl->>Gemini: POST /v1beta/models/gemini-3.5-flash-lite:generateContent?key=GEMINI_API_KEY
    Gemini-->>ACtrl: 200 OK Candidate JSON text
    ACtrl->>ACtrl: Strip markdown fences & parse JSON map
    ACtrl-->>React: 200 OK { description, amount, categoryName, date }
    React->>React: Match categoryName to categoryId & populate form state
    React-->>User: Display auto-filled Expense Form ready for review & submission
```

---

## 9. Conclusion, Limitations & Future Scope

### 9.1 Conclusion
The **Personal Expense & Budget Tracker** successfully achieves all general and specific objectives defined during the planning phase of the Software Development Life Cycle. By combining a normalized **PostgreSQL** relational database, a modular **Java Spring Boot** REST API (`Model-DAO-Controller` architecture with `JdbcTemplate` and `RestClient`), **Google Gemini API** natural-language processing, and an interactive **React** frontend, the system provides a reliable, AI-assisted multi-user platform for managing monthly personal finances.

Users can securely register with `BCrypt`-encrypted credentials, define custom category budget limits, log expenses either via plain-English AI parsing or manual entry, and gain immediate visual insight through month-filtered **Recharts** visualizations and downloadable `.csv` reports. The project demonstrates end-to-end full-stack software engineering principles, external LLM integration, parameterized SQL security, and responsive user-centered design.

---

### 9.2 Current System Limitations
1. **Client-Side Session Storage:** User session state currently relies on browser `localStorage` storing the authenticated user profile rather than stateless cryptographic tokens (JWT) or server-side HTTP-only cookies.
2. **Text-Only AI Entry (No Receipt OCR):** While users can enter expenses via natural-language text, the system does not yet parse uploaded receipt images or bank statement files (`OFX`/`CSV`).
3. **Single-Currency Support:** All monetary values and budget calculations are formatted in a single default currency (`USD`) without multi-currency conversion.
4. **No Automated Recurring Schedules:** Monthly fixed bills (e.g., rent or subscriptions) must be logged individually each month rather than generated automatically.

---

### 9.3 Future Scope & Enhancements
1. **Stateless JWT Authentication & Route Guards:** Implement Spring Security with JSON Web Tokens (`JJWT`) so every `/api/expenses`, `/api/categories`, and `/api/ai` request cryptographically verifies user ownership on the server side.
2. **Multimodal Receipt Scanning & AI Budget Insights:** Extend the Gemini integration to extract line items from uploaded receipt photos and generate personalized monthly spending recommendations.
3. **Multi-Month Trend & Forecasting Analytics:** Add a 6-to-12-month historical line chart and average monthly burn-rate projections to help users forecast long-term savings goals.
4. **Recurring Expenses & Budget Notifications:** Introduce a scheduled Spring Boot background job (`@Scheduled`) to auto-log recurring bills and send automated email alerts when a category reaches 80% or 100% of its monthly limit.
5. **Cloud Deployment & CI/CD Pipeline:** Containerize the backend with Docker and configure automated GitHub Actions pipelines for continuous deployment to Render and Vercel.