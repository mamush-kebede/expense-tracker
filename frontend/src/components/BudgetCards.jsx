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
                onClick={() => onDeleteCategory(cat.categoryId)}
                title="Delete Category"
                className="delete-icon-btn"
              >
                ×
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