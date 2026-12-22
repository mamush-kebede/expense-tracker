function formatMonthLabel(monthStr) {
  if (!monthStr || !monthStr.includes('-')) return monthStr;
  const [year, month] = monthStr.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function formatExpenseDate(dateStr) {
  if (!dateStr || !dateStr.includes('-')) return dateStr;
  const [year, month, day] = dateStr.split('-');
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function formatCategoryName(name) {
  if (!name) return '';
  return name
    .replace(/\band\b/gi, '&')
    .split(' ')
    .map((word) => (word === '&' ? '&' : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()))
    .join(' ');
}

function ExpenseTable({
  selectedMonth,
  displayedExpenses,
  categories,
  searchQuery,
  setSearchQuery,
  filterCategoryId,
  setFilterCategoryId,
  onExportCSV,
  getCategoryName,
  onEditClick,
  onDeleteClick
}) {
  const formattedMonth = formatMonthLabel(selectedMonth);

  return (
    <section className="section">
      <div className="table-header">
        <h2>
          Expenses for {formattedMonth} ({displayedExpenses.length})
        </h2>

        <div className="table-controls">
          <input
            type="text"
            placeholder="Search description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <select
            value={filterCategoryId}
            onChange={(e) => setFilterCategoryId(e.target.value)}
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.categoryId} value={cat.categoryId}>
                {formatCategoryName(cat.name)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onExportCSV}
            disabled={displayedExpenses.length === 0}
            className="btn-secondary"
          >
            Export CSV
          </button>
        </div>
      </div>

      {displayedExpenses.length === 0 ? (
        <p className="empty-state">No matching expenses found for this filter.</p>
      ) : (
        <div className="table-wrapper">
          <table className="expense-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayedExpenses.map((exp) => (
                <tr key={exp.expenseId}>
                  <td>{formatExpenseDate(exp.expenseDate)}</td>
                  <td>
                    <span className="category-badge">
                      {formatCategoryName(getCategoryName(exp.categoryId))}
                    </span>
                  </td>
                  <td className="description-cell">{exp.description}</td>
                  <td className="amount-cell">
                    ${Number(exp.amount).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </td>
                  <td className="action-buttons">
                    <button
                      type="button"
                      onClick={() => onEditClick(exp)}
                      title="Edit Expense"
                      aria-label={`Edit ${exp.description}`}
                      className="table-icon-btn edit-btn"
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
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteClick(exp.expenseId)}
                      title="Delete Expense"
                      aria-label={`Delete ${exp.description}`}
                      className="table-icon-btn delete-btn"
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default ExpenseTable;