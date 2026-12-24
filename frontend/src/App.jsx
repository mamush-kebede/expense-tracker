import { useState, useEffect } from 'react';
import Auth from './Auth';
import SpendingCharts from './components/SpendingCharts';
import BudgetCards from './components/BudgetCards';
import ExpenseTable from './components/ExpenseTable';
import './App.css';

function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = sessionStorage.getItem('expenseTrackerUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [authModalMode, setAuthModalMode] = useState(null);

  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);

  const [selectedMonth, setSelectedMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategoryId, setFilterCategoryId] = useState('ALL');

  const [editingId, setEditingId] = useState(null);
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const [coachData, setCoachData] = useState(null);
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState('');

  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryBudget, setNewCategoryBudget] = useState('');

  const handleLoginSuccess = (user) => {
    sessionStorage.setItem('expenseTrackerUser', JSON.stringify(user));
    setCurrentUser(user);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('expenseTrackerUser');
    setCurrentUser(null);
    setCategories([]);
    setExpenses([]);
    setCategoryId('');
    setCoachData(null);
  };

  const fetchData = async () => {
    if (!currentUser) return;
    try {
      const [catRes, expRes] = await Promise.all([
        fetch(`http://localhost:8080/api/categories/user/${currentUser.userId}`),
        fetch(`http://localhost:8080/api/expenses/user/${currentUser.userId}`)
      ]);
      const catData = await catRes.json();
      const expData = await expRes.json();

      setCategories(catData);
      setExpenses(expData);
      if (catData.length > 0 && !categoryId) {
        setCategoryId(catData[0].categoryId);
      }
    } catch (error) {
      console.error('Error connecting to backend:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentUser]);

  useEffect(() => {
    setCoachData(null);
    setCoachError('');
  }, [selectedMonth]);

  if (!currentUser) {
    return (
      <div className="landing-page">
        <nav className="landing-navbar">
          <div className="landing-brand">
           
            <span className="brand-title"><h1>Personal Expense & Budget Tracker</h1></span>
          </div>
          <div className="landing-nav-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setAuthModalMode('login')}
            >
              Log In
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setAuthModalMode('register')}
            >
              Get Started
            </button>
          </div>
        </nav>

        <main className="landing-hero">
          <span className="landing-pill">AI-Powered Personal Finance</span>
          <h1>Take Full Control of Your Monthly Budget &amp; Spending</h1>
          <p className="landing-description">
            Track daily expenses in plain English with AI Quick-Add, visualize category limits in real time,
            and get personalized saving tips from your built-in AI Monthly Budget Coach.
          </p>

        

          <section className="landing-features">
            <div className="landing-feature-card">
              <h3>AI Quick-Add</h3>
              <p>
                Type natural sentences like <em>&ldquo;Spent $18.50 at Chipotle yesterday&rdquo;</em> and let Gemini auto-fill your expense details.
              </p>
            </div>

            <div className="landing-feature-card">
              <h3>AI Budget Coach</h3>
              <p>
                Analyze your monthly spending habits on demand with actionable insights tailored to your real category limits.
              </p>
            </div>

            <div className="landing-feature-card">
              <h3>Visual Analytics &amp; CSV</h3>
              <p>
                Monitor budget progress bars, interactive spending breakdowns, and export clean monthly CSV reports anytime.
              </p>
            </div>
          </section>
        </main>

        {authModalMode && (
          <div
            className="auth-modal-backdrop"
            onClick={(e) => {
              if (e.target.classList.contains('auth-modal-backdrop')) {
                setAuthModalMode(null);
              }
            }}
          >
            <div className="auth-modal-container">
              <button
                type="button"
                className="auth-modal-close"
                aria-label="Close login modal"
                onClick={() => setAuthModalMode(null)}
              >
                &times;
              </button>
              <Auth
                initialMode={authModalMode}
                onLoginSuccess={(user) => {
                  setAuthModalMode(null);
                  handleLoginSuccess(user);
                }}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  const getCategoryName = (id) => {
    if (!id) return 'Uncategorized';
    const found = categories.find((c) => c.categoryId === id);
    return found ? found.name : 'Uncategorized';
  };

  const filteredExpenses = expenses.filter(
    (exp) => exp.expenseDate && exp.expenseDate.startsWith(selectedMonth)
  );

  const displayedExpenses = filteredExpenses.filter((exp) => {
    const matchesCategory =
      filterCategoryId === 'ALL' || exp.categoryId === parseInt(filterCategoryId);
    const matchesSearch =
      exp.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

const handleExportCSV = () => {
    if (displayedExpenses.length === 0) return;

    const formatExcelDate = (dateStr) => {
      if (!dateStr) return '';
      const [year, month, day] = dateStr.split('-');
      // Wrapping in ="..." prevents Excel from auto-converting into a wide date that turns into ####
      return `="${month}/${day}/${year}"`;
    };

    const headers = ['Date', 'Category', 'Description', 'Amount'];
    const rows = displayedExpenses.map((exp) => [
      formatExcelDate(exp.expenseDate),
      `"${getCategoryName(exp.categoryId).replace(/"/g, '""')}"`,
      `"${exp.description.replace(/"/g, '""')}"`,
      exp.amount.toFixed(2)
    ]);

    const csvString = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    // Using Blob with UTF-8 BOM ensures Excel opens special characters and formatted cells cleanly
    const blob = new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `expenses_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const categoryStats = categories.map((cat) => {
    const spent = filteredExpenses
      .filter((exp) => exp.categoryId === cat.categoryId)
      .reduce((sum, exp) => sum + exp.amount, 0);

    return {
      categoryId: cat.categoryId,
      name: cat.name,
      Budget: Number(cat.monthlyBudget.toFixed(2)),
      Spent: Number(spent.toFixed(2)),
      remaining: cat.monthlyBudget - spent,
      isOverBudget: spent > cat.monthlyBudget
    };
  });

  const pieData = categoryStats
    .filter((item) => item.Spent > 0)
    .map((item) => ({ name: item.name, value: item.Spent }));

  const totalMonthlySpent = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalMonthlyBudget = categories.reduce((sum, cat) => sum + cat.monthlyBudget, 0);
  const remainingBudget = totalMonthlyBudget - totalMonthlySpent;
  const budgetUsedPercent =
    totalMonthlyBudget > 0 ? ((totalMonthlySpent / totalMonthlyBudget) * 100).toFixed(1) : '0.0';

  const formattedHeaderMonth = (() => {
    if (!selectedMonth || !selectedMonth.includes('-')) return selectedMonth;
    const [year, month] = selectedMonth.split('-');
    return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    });
  })();

  const handleAddCategory = async (e) => {
    e.preventDefault();
    const categoryPayload = {
      userId: currentUser.userId,
      name: newCategoryName.trim(),
      monthlyBudget: parseFloat(newCategoryBudget)
    };

    try {
      const response = await fetch('http://localhost:8080/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(categoryPayload)
      });

      if (response.ok) {
        setNewCategoryName('');
        setNewCategoryBudget('');
        fetchData();
      } else {
        const errText = await response.text();
        alert(`Failed to add category (${response.status}): ${errText}`);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteCategory = async (id) => {
    const categoryName = getCategoryName(id);
    const confirmed = window.confirm(
      `Are you sure you want to delete the "${categoryName}" category? This action cannot be undone.`
    );
    if (!confirmed) return;

    const response = await fetch(`http://localhost:8080/api/categories/${id}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      if (parseInt(categoryId) === id) setCategoryId('');
      fetchData();
    }
  };
  const handleAiQuickAdd = async (e) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    setAiLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/ai/parse-expense', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: aiPrompt,
          categories: categories.map((c) => c.name),
        }),
      });

      if (!response.ok) {
        const errorDetails = await response.text();
        console.error('Backend AI error:', response.status, errorDetails);
        throw new Error(errorDetails || 'Failed to parse expense');
      }

      const data = await response.json();

      setDescription(data.description || '');
      setAmount(data.amount || '');
      setExpenseDate(data.date || new Date().toISOString().split('T')[0]);

      const matchedCat = categories.find(
        (cat) => cat.name.toLowerCase() === (data.categoryName || '').toLowerCase()
      );
      if (matchedCat) {
        setCategoryId(matchedCat.categoryId);
      }

      setAiPrompt('');
    } catch (err) {
      console.error('AI Quick-Add failed:', err);
      alert('Could not auto-fill from that text. Please fill the form manually.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleGenerateCoachInsights = async () => {
    setCoachLoading(true);
    setCoachError('');

    try {
      const response = await fetch('http://localhost:8080/api/ai/budget-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          month: formattedHeaderMonth,
          totalBudget: totalMonthlyBudget.toFixed(2),
          totalSpent: totalMonthlySpent.toFixed(2),
          budgets: categoryStats.map((c) => ({
            category: c.name,
            budget: c.Budget,
            spent: c.Spent,
            remaining: Number(c.remaining.toFixed(2))
          })),
          expenses: filteredExpenses.slice(0, 25).map((exp) => ({
            description: exp.description,
            amount: exp.amount,
            category: getCategoryName(exp.categoryId),
            date: exp.expenseDate
          }))
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Unable to generate insights right now.');
      }

      const data = await response.json();
      setCoachData(data);
    } catch (err) {
      setCoachError(err.message || 'Could not reach AI Budget Coach.');
    } finally {
      setCoachLoading(false);
    }
  };

  const handleSubmitExpense = async (e) => {
    e.preventDefault();
    const expensePayload = {
      userId: currentUser.userId,
      categoryId: parseInt(categoryId),
      amount: parseFloat(amount),
      description,
      expenseDate
    };

    const url = editingId
      ? `http://localhost:8080/api/expenses/${editingId}`
      : 'http://localhost:8080/api/expenses';

    const method = editingId ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expensePayload)
    });

    if (response.ok) {
      resetForm();
      fetchData();
    }
  };

  const handleEditClick = (exp) => {
    setEditingId(exp.expenseId);
    setCategoryId(exp.categoryId);
    setAmount(exp.amount);
    setDescription(exp.description);
    setExpenseDate(exp.expenseDate);
  };

  const handleDeleteClick = async (expenseId) => {
    const response = await fetch(`http://localhost:8080/api/expenses/${expenseId}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      if (editingId === expenseId) resetForm();
      fetchData();
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setAmount('');
    setDescription('');
    setExpenseDate(new Date().toISOString().split('T')[0]);
    if (categories.length > 0) setCategoryId(categories[0].categoryId);
  };

  return (
    <div className="app-container">
      <header className="unified-navbar">
        <div className="navbar-brand">
          <h1>Personal Expense &amp; Budget Tracker</h1>
          <span className="navbar-subtitle">Financial overview for {formattedHeaderMonth}</span>
        </div>

        <div className="navbar-controls">
          <label className="month-picker-compact">
            <span>Month</span>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            />
          </label>

          <div className="user-pill">
            <span className="user-avatar">
              {currentUser.username ? currentUser.username.charAt(0).toUpperCase() : 'U'}
            </span>
            <span className="user-name">{currentUser.username}</span>
            <button onClick={handleLogout} className="btn-logout-inline">
              Log Out
            </button>
          </div>
        </div>
      </header>

      <section className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">Total Monthly Budget</span>
          <span className="kpi-value">
            ${totalMonthlyBudget.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span className="kpi-meta">{categories.length} active categories</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">Total Spent</span>
          <span className="kpi-value">
            ${totalMonthlySpent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span className="kpi-meta">{budgetUsedPercent}% of monthly budget</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">Remaining Balance</span>
          <span className={`kpi-value ${remainingBudget < 0 ? 'text-danger' : 'text-sage'}`}>
            {remainingBudget < 0 ? '-' : ''}$
            {Math.abs(remainingBudget).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </span>
          <span className="kpi-meta">
            {remainingBudget < 0 ? 'Over monthly budget' : 'Available to spend'}
          </span>
        </div>
      </section>

      <section className="section">
        <div className="card coach-card">
          <div className="coach-header">
            <div>
              <h2 className="card-title-left">AI Monthly Budget Coach</h2>
              <p className="coach-subtext">
                Get personalized spending insights and saving tips for {formattedHeaderMonth}.
              </p>
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={handleGenerateCoachInsights}
              disabled={coachLoading || categories.length === 0}
            >
              {coachLoading ? 'Analyzing...' : coachData ? 'Refresh Insights' : 'Analyze My Spending'}
            </button>
          </div>

          {coachError && (
            <div className="auth-error" style={{ marginTop: '14px', marginBottom: 0 }}>
              {coachError}
            </div>
          )}

          {coachData && (
            <div className={`coach-results status-${coachData.status || 'on_track'}`}>
              <p className="coach-headline">{coachData.headline}</p>
              <ul className="coach-tips-list">
                {coachData.insights?.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <SpendingCharts
        selectedMonth={selectedMonth}
        pieData={pieData}
        categoryStats={categoryStats}
      />

      <BudgetCards
        selectedMonth={selectedMonth}
        categoryStats={categoryStats}
        onDeleteCategory={handleDeleteCategory}
        newCategoryName={newCategoryName}
        setNewCategoryName={setNewCategoryName}
        newCategoryBudget={newCategoryBudget}
        setNewCategoryBudget={setNewCategoryBudget}
        onAddCategory={handleAddCategory}
      />

      <section className="section">
        <h2>{editingId ? 'Edit Expense' : 'Add New Expense'}</h2>

        <form onSubmit={handleAiQuickAdd} className="inline-form ai-quick-form">
          <input
            type="text"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder='AI Quick-Add: e.g. "Spent $18.50 at Chipotle yesterday"'
            disabled={aiLoading}
          />
          <button
            type="submit"
            className="btn-primary form-action-btn"
            disabled={aiLoading || !aiPrompt.trim()}
          >
            {aiLoading ? 'Parsing...' : 'Smart Fill'}
          </button>
        </form>

        <form onSubmit={handleSubmitExpense} className="inline-form">
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
            <option value="" disabled>Select Category</option>
            {categories.map((cat) => (
              <option key={cat.categoryId} value={cat.categoryId}>
                {cat.name
                  .replace(/\band\b/gi, '&')
                  .split(' ')
                  .map((word) => (word === '&' ? '&' : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()))
                  .join(' ')}
              </option>
            ))}
          </select>
          <input
            type="number"
            step="0.01"
            placeholder="Amount ($)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
          <input
            type="date"
            value={expenseDate}
            onChange={(e) => setExpenseDate(e.target.value)}
            required
          />
          <button type="submit" className="btn-primary form-action-btn">
            {editingId ? 'Save Changes' : 'Add Expense'}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="btn-secondary">
              Cancel
            </button>
          )}
        </form>
      </section>

      <ExpenseTable
        selectedMonth={selectedMonth}
        displayedExpenses={displayedExpenses}
        categories={categories}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filterCategoryId={filterCategoryId}
        setFilterCategoryId={setFilterCategoryId}
        onExportCSV={handleExportCSV}
        getCategoryName={getCategoryName}
        onEditClick={handleEditClick}
        onDeleteClick={handleDeleteClick}
      />
    </div>
  );
}

export default App;