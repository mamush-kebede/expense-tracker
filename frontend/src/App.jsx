import { useState, useEffect } from 'react';
import Auth from './Auth';
import SpendingCharts from './components/SpendingCharts';
import BudgetCards from './components/BudgetCards';
import ExpenseTable from './components/ExpenseTable';
import './App.css';

function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('expenseTrackerUser');
    return saved ? JSON.parse(saved) : null;
  });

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

  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryBudget, setNewCategoryBudget] = useState('');

  const handleLoginSuccess = (user) => {
    localStorage.setItem('expenseTrackerUser', JSON.stringify(user));
    setCurrentUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem('expenseTrackerUser');
    setCurrentUser(null);
    setCategories([]);
    setExpenses([]);
    setCategoryId('');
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

  if (!currentUser) {
    return <Auth onLoginSuccess={handleLoginSuccess} />;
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

    const headers = ['Date', 'Category', 'Description', 'Amount'];
    const rows = displayedExpenses.map((exp) => [
      exp.expenseDate,
      `"${getCategoryName(exp.categoryId).replace(/"/g, '""')}"`,
      `"${exp.description.replace(/"/g, '""')}"`,
      exp.amount.toFixed(2)
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `expenses_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
    const response = await fetch(`http://localhost:8080/api/categories/${id}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      if (parseInt(categoryId) === id) setCategoryId('');
      fetchData();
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
      <div className="top-bar">
        <span>
          Signed in as <strong>{currentUser.username}</strong> ({currentUser.email})
        </span>
        <button onClick={handleLogout} className="btn-small">
          Log Out
        </button>
      </div>

      <header className="dashboard-header">
        <div>
          <h1>Personal Expense & Budget Tracker</h1>
          <p className="subtitle">
            Total Spent in {selectedMonth}: <strong>${totalMonthlySpent.toFixed(2)}</strong> / ${totalMonthlyBudget.toFixed(2)}
          </p>
        </div>

        <label className="month-picker">
          Filter Month:
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          />
        </label>
      </header>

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
        <form onSubmit={handleSubmitExpense} className="inline-form">
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
            <option value="" disabled>Select Category</option>
            {categories.map((cat) => (
              <option key={cat.categoryId} value={cat.categoryId}>
                {cat.name}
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
          <button type="submit" className="btn-primary">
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