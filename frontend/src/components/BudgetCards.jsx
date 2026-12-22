function formatMonthLabel(monthStr) {
  if (!monthStr || !monthStr.includes('-')) return monthStr;
  const [year, month] = monthStr.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function formatCategoryName(name) {
  if (!name) return '';
  return name
    .replace(/\band\b/gi, '&')
    .split(' ')
    .map((word) => (word === '&' ? '&' : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()))
    .join(' ');
}

function BudgetCards({
  selectedMonth,
  categoryStats,
  onDeleteCategory,
  newCategoryName,
  setNewCategoryName,
  newCategoryBudget,
  setNewCategoryBudget,
  onAddCategory
}) {
  const formattedMonth = formatMonthLabel(selectedMonth);

  return (
    <section className="section">
      <h2>Monthly Budgets — {formattedMonth}</h2>
      <div className="budget-grid">
        {categoryStats.map((cat) => {
          const percent = cat.Budget > 0 ? Math.min((cat.Spent / cat.Budget) * 100, 100) : 0;

          return (
            <div
              key={cat.categoryId}
              className={`card budget-card ${cat.isOverBudget ? 'over-budget' : ''}`}
            >
              <button
                type="button"
                onClick={() => onDeleteCategory(cat.categoryId)}
                title="Delete Category"
                aria-label={`Delete ${cat.name} category`}
                className="delete-icon-btn"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  <line x1="10" y1="11" x2="10" y2="17" />
                  <line x1="14" y1="11" x2="14" y2="17" />
                </svg>
              </button>
              <div className="budget-title">{formatCategoryName(cat.name)}</div>
              <p className="budget-amounts">
                Spent: <strong>${cat.Spent.toFixed(2)}</strong> / ${cat.Budget.toFixed(2)}
              </p>

              <div className="progress-bar-bg">
                <div
                  className={`progress-bar-fill ${cat.isOverBudget ? 'fill-danger' : 'fill-ok'}`}
                  style={{ width: `${percent}%` }}
                />
              </div>

              <small className={cat.isOverBudget ? 'text-danger' : 'text-success'}>
                {cat.isOverBudget
                  ? `Over by $${Math.abs(cat.remaining).toFixed(2)}`
                  : `$${cat.remaining.toFixed(2)} remaining`}
              </small>
            </div>
          );
        })}
      </div>

      <h3 className="subsection-title-left">Create New Budget Category</h3>
      <form onSubmit={onAddCategory} className="inline-form">
        <input
          type="text"
          placeholder="Category Name (e.g., Fitness)"
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          required
        />
        <input
          type="number"
          step="0.01"
          min="0"
          placeholder="Monthly Limit ($)"
          value={newCategoryBudget}
          onChange={(e) => setNewCategoryBudget(e.target.value)}
          required
        />
        <button type="submit" className="btn-primary">Add Category</button>
      </form>
    </section>
  );
}

export default BudgetCards;