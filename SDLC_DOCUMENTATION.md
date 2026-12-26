# Software Development Life Cycle (SDLC) Documentation
## Project Title: Personal Expense & Budget Tracker

---

## 1. Introduction & Background
Managing personal finances effectively requires clear visibility into recurring expenses, monthly budget limits, and category-level spending habits. Many individuals rely on manual spreadsheets or disconnected notes, making it difficult to track real-time budget consumption or identify overspending before the end of the month.

The **Personal Expense & Budget Tracker** is a full-stack web application developed using **Java (Spring Boot)**, **PostgreSQL**, **React**, and the **Google Gemini API** to centralize expense logging, automate natural-language expense entry, provide AI-driven monthly budget coaching, track monthly budgets, and deliver visual spending analytics for individual users.

---

## 2. Problem Statement
Existing manual expense-tracking methods suffer from three primary limitations:
1. **Lack of Real-Time Budget Feedback & Coaching:** Users often realize they have exceeded their monthly spending limits only after reviewing end-of-month bank statements, without actionable guidance on how to adjust spending habits mid-month.
2. **Fragmented Data & Poor Visualization:** Raw lists of transactions fail to highlight which spending categories consume the largest share of monthly income.
3. **Friction in Manual Data Entry & Multi-User Isolation:** Local spreadsheets require tedious multi-field entry for every purchase and lack secure user authentication, session isolation, relational integrity, and easy filtering/exporting capabilities across time periods.

---

## 3. Project Objectives

### 3.1 General Objective
To design, develop, test, and deploy a secure, AI-assisted multi-user full-stack web application that enables individuals to record daily expenses effortlessly, manage monthly category budgets, receive personalized AI spending insights, and analyze personal financial patterns in real time.

### 3.2 Specific Objectives
1. **Relational Data Modeling:** To design and implement a normalized PostgreSQL database schema (`users`, `categories`, `expenses`) that enforces data integrity through primary keys, foreign keys, and cascading rules.
2. **RESTful Backend & Resilient AI Integration:** To build a modular backend API using Java and Spring Boot (`Model-DAO-Controller` architecture) with parameterized SQL queries (`JdbcTemplate`) for CRUD operations and Spring `RestClient` integration with the **Google Gemini API** (`gemini-2.5-flash-lite`, `gemini-2.5-flash`, `gemini-3.5-flash-lite`) featuring multi-model failover for natural-language expense parsing and monthly budget coaching.
3. **Landing Experience, Authentication & Session Security:** To provide a public SaaS landing page with modal login/registration flows, `BCrypt` password hashing, password reset token support, `sessionStorage`-based browser session isolation, and externalized environment variables (`GEMINI_API_KEY`).
4. **Budget Tracking & Over-Budget Alerts:** To enable users to create custom spending categories with monthly limits and receive immediate visual progress indicators when spending approaches or exceeds those limits.
5. **Interactive Data Visualization & Reporting:** To develop a responsive React user interface featuring month/year filtering, Recharts donut and bar visualizations, keyword/category search, and one-click `.csv` export functionality.

---

## 4. Scope of the Project

### 4.1 In-Scope Features
- Public SaaS landing page with dedicated **Log In** and **Get Started** modal entry points.
- User registration, login, password reset workflow, and browser-tab session isolation (`sessionStorage`).
- Automated creation of default budget categories upon new account registration.
- **AI Natural-Language Expense Parser (Smart Fill):** Converts plain-English descriptions (e.g., *"Spent $18.50 at Chipotle yesterday"*) into structured JSON (`description`, `amount`, `categoryName`, and ISO date) to auto-fill expense forms.
- **AI Monthly Budget Coach:** Evaluates monthly budget totals, category spending ratios, and recent transactions to return a status badge (`on_track`, `warning`, `over_budget`), headline summary, and three actionable saving tips.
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
- **FR-01 (Landing Page, Registration & Login):** Unauthenticated visitors shall view a public product landing page with modal entry points for **Log In** (`login` mode) and **Get Started** (`register` mode). The system shall encrypt passwords using `BCrypt`, support password reset tokens, and store active user state in `sessionStorage` so closing the browser terminates the session.
- **FR-02 (Category & Budget Management):** Authenticated users shall be able to create spending categories with a designated `monthly_budget` and delete existing categories without losing historical expense amounts.
- **FR-03 (AI Natural-Language Expense Parsing):** The system shall accept free-form expense text alongside the user's active category list via `POST /api/ai/parse-expense`, resolve relative dates against `LocalDate.now()`, and auto-populate the expense entry form with extracted fields.
- **FR-04 (AI Monthly Budget Coach):** The system shall aggregate monthly budget totals, per-category progress, and recent transactions via `POST /api/ai/budget-coach` and render a structured financial review (`headline`, `status`, and `insights[]`) that automatically resets when the user switches months.
- **FR-05 (Expense Recording & Modification):** Users shall be able to log new expenses (amount, category, description, date), edit existing entries, and delete entries.
- **FR-06 (Monthly Budget Calculation):** The system shall dynamically calculate total spent, remaining balance, and percentage utilized per category for any selected month and year.
- **FR-07 (Analytics & Export):** The system shall render category breakdown charts and allow users to filter expenses by search text or category and export visible records to a `.csv` file.

### 5.2 Non-Functional Requirements
- **NFR-01 (Security & Privacy):** Passwords shall never be stored or transmitted back to the client in plain text; all SQL operations shall use parameterized queries to prevent SQL injection; third-party API keys (`GEMINI_API_KEY`) shall be injected via server-side environment variables and excluded from version control; browser sessions shall use `sessionStorage` to protect sensitive financial records on shared devices.
- **NFR-02 (AI Reliability & Fault Tolerance):** `AiController.callGeminiWithFallback()` shall sequentially attempt `gemini-2.5-flash-lite`, `gemini-2.5-flash`, and `gemini-3.5-flash-lite` with a 1-second retry backoff on `503 Service Unavailable` or `429 Too Many Requests` errors.
- **NFR-03 (Usability & Accessibility):** The user interface shall use a Modern Slate Navy & Sapphire frosted-card design system (`#1e3a5f` accents on `#eef3f9` dot-grid canvas), clear visual hierarchy, loading indicators during AI requests, and responsive grid layouts across desktop and tablet screens.
- **NFR-04 (Maintainability):** The codebase shall follow separation of concerns across database (`schema.sql`), backend layers (`model`, `dao`, `controller`), and modular React UI components.

---

## 6. SDLC Methodology & Phase Breakdown

This project was executed following an **Iterative Incremental SDLC Model**, allowing each architectural layer to be built, verified, and integrated before adding AI capabilities and higher-level analytics:

### Phase 1: Requirement Analysis & Planning
- Defined core user stories (landing page onboarding, account creation, budget setup, AI-assisted and manual daily expense logging, AI monthly budget coaching, and monthly review).
- Selected the technology stack: **PostgreSQL** (relational storage), **Java + Spring Boot + `JdbcTemplate` + `RestClient`** (REST API & AI gateway), **Google Gemini API** (NLP extraction & financial coaching), and **React + Vite + Recharts** (client UI).

### Phase 2: System & Database Design
- Designed the Entity-Relationship (ER) model with three normalized tables (`users`, `categories`, `expenses`).
- Established referential integrity rules (`ON DELETE CASCADE` for user deletion; `ON DELETE SET NULL` when a category is deleted so historical expenses are preserved as *Uncategorized*).
- Defined RESTful API endpoint contracts (`/api/users`, `/api/categories`, `/api/expenses`, `/api/ai/parse-expense`, and `/api/ai/budget-coach`).

### Phase 3: Implementation (Backend, AI Integration & Frontend)
- **Database Layer:** Authored `schema.sql` and `data.sql` for automated schema initialization.
- **Backend & AI Layer:** Implemented Java POJO models, `JdbcTemplate` DAO classes, `BCrypt` password hashing, and Spring `@RestController` endpoints (`UserController`, `CategoryController`, `ExpenseController`, and `AiController` featuring `callGeminiWithFallback()` and structured JSON schema prompting).
- **Frontend Layer:** Built modular React components (`Auth.jsx`, `SpendingCharts.jsx`, `BudgetCards.jsx`, `ExpenseTable.jsx`) with a public SaaS landing page, modal authentication (`sessionStorage`), AI Smart Fill auto-fill, AI Monthly Budget Coach card, CSV export, and a Modern Slate Navy & Sapphire stylesheet (`index.css` and `App.css`).



## Phase 4: Testing & Verification

To ensure production reliability across authentication, financial calculations, and AI endpoints, the application is verified through both an **automated JUnit 5 + MockMvc integration test suite** and **manual end-to-end functional testing**.

### 4.1 Automated Backend Integration Tests (`mvn test`)

The Spring Boot backend includes **6 automated integration tests** executed via Maven Surefire (`cd backend && mvn test`). All database-mutating test classes are annotated with `@Transactional` so test users, categories, and transactions automatically roll back in PostgreSQL after each test run:

| Test Suite | Tests | Endpoints & Scenarios Verified | Expected Outcome |
| :--- | :---: | :--- | :--- |
| `BackendApplicationTests` | 1 | Spring Boot 4.2.1 context initialization and PostgreSQL HikariCP connection pooling | Context loads with 0 errors |
| `UserControllerTest` | 2 | `POST /api/users/register` (valid user with `BCrypt` hashing) & `POST /api/users/login` (wrong password) | `201 Created` on register; `401 Unauthorized` on invalid login |
| `ExpenseControllerTest` | 3 | `POST /api/expenses` (valid & negative amounts), `GET /api/expenses/user/{userId}`, `DELETE /api/expenses/{expenseId}` | `201 Created` on valid expense; `400 Bad Request` on amount <= 0; `200 OK` on list fetch; `404 Not Found` on missing ID |

### 4.2 End-to-End Functional & AI Verification

| Test Case ID | Feature / Endpoint | Test Scenario | Expected Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| **TC-01** | Authentication (`POST /api/users/*`) | Register a new account and log in with valid credentials | Password hashed with `BCrypt`, starter categories seeded, `sessionStorage` session active | Passed |
| **TC-02** | Budget Categories (`/api/categories`) | Create a category with a monthly limit and exceed 100% spending | Progress bar updates in real time and triggers visual over-budget warning | Passed |
| **TC-03** | AI Smart Fill (`POST /api/ai/parse-expense`) | Submit natural-language text (*"Spent \$18.50 at Chipotle yesterday"*) | Returns structured JSON (`description`, `amount`, `categoryName`, `expenseDate`) and pre-fills form | Passed |
| **TC-04** | AI Budget Coach (`POST /api/ai/budget-coach`) | Request monthly spending analysis with active categories and expenses | Returns status (`on_track`, `warning`, or `over_budget`), headline summary, and 3 saving tips | Passed |
| **TC-05** | Gemini 3-Model Failover | Simulate `503` / `429` rate-limit spike on primary Gemini model | `callGeminiWithFallback()` automatically retries across backup models without UI failure | Passed |
| **TC-06** | Analytics & CSV Export | Filter dashboard by month/year and click **Export CSV** | Recharts donut/bar charts update accurately and valid `.csv` file downloads | Passed |


### Phase 5: Deployment & Documentation
- Configured `.gitignore` and `application.properties.example` to protect sensitive database credentials and `GEMINI_API_KEY`.
- Created local launch scripts and published version-controlled source code and Mermaid architecture documentation to GitHub.

---

## 7. Test Cases Summary

| Test ID | Test Scenario | Input / Action | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Landing Page & Modal Registration | Click **Get Started** on landing page; submit new username, email, and password | Modal opens in `register` mode; user saved with `BCrypt` hash; 3 starter categories created; redirected to dashboard | **Passed** |
| **TC-02** | Duplicate Email Check | Register with an already existing email | Backend returns `409 Conflict` and modal displays error alert | **Passed** |
| **TC-03** | Session Isolation on Close | Log in, close browser completely, and reopen `http://localhost:5173` | `sessionStorage` clears on browser close; user is returned to the public landing page | **Passed** |
| **TC-04** | Create Budget Category | Enter category `Fitness` and limit `100.00` | New budget card appears with `$0.00 / $100.00` and `$100.00 remaining` | **Passed** |
| **TC-05** | Add & Edit Expense | Add `$120.00` expense under `Fitness`, then edit to `$85.00` | Budget card turns red when over `$100.00`, then updates to `$15.00 remaining` after edit | **Passed** |
| **TC-06** | Month Filter & Charts | Switch month picker from current month to prior month | Charts, budget totals, and expense table dynamically update to match selected `YYYY-MM`; prior AI coach insights reset | **Passed** |
| **TC-07** | Search & CSV Export | Filter by keyword and click **Export CSV** | Downloads `expenses_YYYY-MM.csv` containing only the filtered rows | **Passed** |
| **TC-08** | AI Natural-Language Quick-Add | Enter *"Spent $18.50 at Chipotle yesterday"* and click **Smart Fill** | `POST /api/ai/parse-expense` returns `200 OK`; form auto-fills Description, Amount (`18.50`), matching Category, and ISO Date | **Passed** |
| **TC-09** | AI Monthly Budget Coach & Failover | Click **Analyze My Spending** on dashboard | `POST /api/ai/budget-coach` (with automatic multi-model failover) returns `200 OK`; displays status-colored card with headline and 3 tailored tips | **Passed** |

---

## 8. System Design Diagrams

### 8.1 Use Case Diagram

```mermaid
flowchart LR
    Guest([Guest User])
    User([Authenticated User])
    Gemini([External System: Google Gemini API])

    subgraph System [Personal Expense & Budget Tracker System]
        UC0([View SaaS Landing Page])
        UC1([Register Account via Get Started Modal])
        UC2([Log In / Reset Password via Log In Modal])
        UC3([Create & Delete Budget Categories])
        UC4([Set Monthly Budget Limits])
        UC5([AI Quick-Add Expense via Smart Fill])
        UC6([Add, Edit & Delete Expenses])
        UC7([Analyze Monthly Spending via AI Budget Coach])
        UC8([Filter Expenses by Month, Category & Keyword])
        UC9([View Spending Analytics Donut & Bar Charts])
        UC10([Export Monthly Report to CSV])
        UC11([Log Out / Auto-Clear Session])
    end

    Guest --> UC0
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
    User --> UC11

    UC1 -.->|includes| UC4
    UC5 -.->|extends| UC6
    UC5 <-->|HTTPS / JSON| Gemini
    UC7 <-->|HTTPS / JSON| Gemini
```

### 8.2 Data Flow Diagram — Level 0 (Context Diagram)

```mermaid
flowchart LR
    User[External Entity: User]
    System((0.0 Personal Expense & Budget Tracker System))
    Gemini[External Entity: Google Gemini API]

    User -->|Registration / Login / Reset Credentials| System
    User -->|Category & Monthly Budget Details| System
    User -->|Natural-Language Expense Sentence| System
    User -->|Expense Details Amount, Date, Category| System
    User -->|Request Monthly AI Coaching Insights| System
    User -->|Month, Search & Category Filters| System

    System -->|Landing Page, Auth Status & User Profile| User
    System -->|Auto-Filled Expense Form Fields| User
    System -->|AI Budget Coach Headline, Status & Saving Tips| User
    System -->|Budget Progress & Over-Budget Alerts| User
    System -->|Interactive Charts & Filtered Expense List| User
    System -->|Downloadable CSV Report .csv| User

    System -->|Expense Parsing & Budget Coaching JSON Prompts| Gemini
    Gemini -->|Structured JSON Responses with Model Failover| System
```

### 8.3 Data Flow Diagram — Level 1

```mermaid
flowchart TD
    User[User]
    Gemini[Google Gemini API]

    P1((1.0 Landing Page, Auth & Onboarding))
    P2((2.0 Manage Budget Categories))
    P3((3.0 Manage Expense Transactions))
    P4((4.0 Analytics, Filtering & CSV Export))
    P5((5.0 AI Expense Parser - Smart Fill))
    P6((6.0 AI Monthly Budget Coach))

    D1[(D1: users)]
    D2[(D2: categories)]
    D3[(D3: expenses)]

    User -->|Credentials Username, Email, Password| P1
    P1 <-->|Verify / Store BCrypt Hash| D1
    P1 -->|Seed 3 Default Categories| D2
    P1 -->|Session State in sessionStorage| User

    User -->|Create / Delete Category & Limit| P2
    P2 <-->|Read / Write Category Records| D2
    D2 -->|Category List & Limits| User

    User -->|Natural-Language Expense Text| P5
    D2 -->|User Category Names| P5
    P5 -->|JSON Extraction Prompt| Gemini
    Gemini -->|Parsed JSON Description, Amount, Category, Date| P5
    P5 -->|Auto-Filled Form Values| User

    User -->|Analyze My Spending Trigger| P6
    D2 -->|Monthly Category Budgets| P6
    D3 -->|Monthly Expenses| P6
    P6 -->|Financial Coaching Prompt| Gemini
    Gemini -->|Structured Headline, Status & Tips JSON| P6
    P6 -->|Coaching Insights Card| User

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

#### Sequence 1: Landing Page Registration & Onboarding

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant React as React Frontend App.jsx & Auth.jsx
    participant Ctrl as UserController Spring Boot
    participant Sec as BCryptPasswordEncoder
    participant UDAO as UserDAO JdbcTemplate
    participant CDAO as CategoryDAO JdbcTemplate
    participant DB as PostgreSQL Database

    User->>React: Click Get Started on Landing Page
    React-->>User: Open Auth Modal in register mode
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
    React->>React: Save user in sessionStorage & close modal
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

#### Sequence 3: AI Smart Fill & AI Monthly Budget Coach (with Multi-Model Failover)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant React as React Frontend App.jsx
    participant ACtrl as AiController Spring Boot
    participant Gemini as Google Gemini API

    rect rgb(238, 243, 249)
        Note over User,Gemini: Flow A: AI Natural-Language Quick-Add (Smart Fill)
        User->>React: Enter "Spent $18.50 at Chipotle yesterday" & click Smart Fill
        React->>ACtrl: POST /api/ai/parse-expense { text, categories }
        ACtrl->>ACtrl: Build prompt with LocalDate.now() & user categories
        ACtrl->>Gemini: POST gemini-2.5-flash-lite (responseMimeType: application/json)
        alt Primary model succeeds
            Gemini-->>ACtrl: 200 OK Candidate JSON text
        else 503 Service Unavailable / 429 Rate Limit
            ACtrl->>Gemini: Backoff 1s & retry gemini-2.5-flash / gemini-3.5-flash-lite
            Gemini-->>ACtrl: 200 OK Candidate JSON text
        end
        ACtrl-->>React: 200 OK { description, amount, categoryName, date }
        React->>React: Match categoryName to categoryId & populate form state
        React-->>User: Display auto-filled Expense Form ready for review & submission
    end

    rect rgb(230, 244, 241)
        Note over User,Gemini: Flow B: AI Monthly Budget Coach
        User->>React: Click Analyze My Spending
        React->>ACtrl: POST /api/ai/budget-coach { month, totalBudget, totalSpent, budgets, expenses }
        ACtrl->>Gemini: Financial coaching prompt via callGeminiWithFallback()
        Gemini-->>ACtrl: 200 OK { headline, insights, status }
        ACtrl-->>React: 200 OK Coaching Insights JSON
        React-->>User: Render status-colored card with headline & 3 saving tips
    end
```

---

## 9. Conclusion, Limitations & Future Scope

### 9.1 Conclusion
The **Personal Expense & Budget Tracker** successfully achieves all general and specific objectives defined during the planning phase of the Software Development Life Cycle. By combining a normalized **PostgreSQL** relational database, a modular **Java Spring Boot** REST API (`Model-DAO-Controller` architecture with `JdbcTemplate` and `RestClient`), resilient **Google Gemini API** integration with multi-model failover, and an interactive **React** frontend, the system provides a reliable, AI-assisted multi-user platform for managing monthly personal finances.

Visitors are greeted by a clean SaaS landing page with modal authentication and `sessionStorage` privacy protection, while authenticated users can define custom category budget limits, log expenses either via plain-English AI Smart Fill or manual entry, receive tailored monthly insights from the AI Budget Coach, and analyze spending through month-filtered **Recharts** visualizations and downloadable `.csv` reports.

---

### 9.2 Current System Limitations
1. **Client-Side Session Storage:** User session state relies on browser `sessionStorage` storing the authenticated user profile (which automatically clears when the browser closes) rather than stateless cryptographic tokens (JWT) or server-side HTTP-only cookies.
2. **Text-Only AI Entry (No Receipt OCR):** While users can enter expenses via natural-language text and generate monthly AI coaching insights, the system does not yet parse uploaded receipt images or bank statement files (`OFX`/`CSV`).
3. **Single-Currency Support:** All monetary values and budget calculations are formatted in a single default currency (`USD`) without multi-currency conversion.
4. **No Automated Recurring Schedules:** Monthly fixed bills (e.g., rent or subscriptions) must be logged individually each month rather than generated automatically.

---

### 9.3 Future Scope & Enhancements
1. **Stateless JWT Authentication & Route Guards:** Implement Spring Security with JSON Web Tokens (`JJWT`) so every `/api/expenses`, `/api/categories`, and `/api/ai` request cryptographically verifies user ownership on the server side.
2. **Multimodal Receipt Scanning:** Extend the Gemini integration to extract line items and totals directly from uploaded receipt photos.
3. **Multi-Month Trend & Forecasting Analytics:** Add a 6-to-12-month historical line chart and average monthly burn-rate projections to help users forecast long-term savings goals.
4. **Recurring Expenses & Budget Notifications:** Introduce a scheduled Spring Boot background job (`@Scheduled`) to auto-log recurring bills and send automated email alerts when a category reaches 80% or 100% of its monthly limit.
5. **Cloud Deployment & CI/CD Pipeline:** Containerize the backend with Docker and configure automated GitHub Actions pipelines for continuous deployment to Render and Vercel.