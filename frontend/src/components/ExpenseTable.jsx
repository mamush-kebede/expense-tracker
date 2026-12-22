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
  return (
    <section className="section">
      <div className="table-header">
        <h2>
          Expenses for {selectedMonth} ({displayedExpenses.length})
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
                {cat.name}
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
                  <td>{exp.expenseDate}</td>
                  <td>
                    <span className="category-badge">{getCategoryName(exp.categoryId)}</span>
                  </td>
                  <td>{exp.description}</td>
                  <td className="amount-cell">${exp.amount.toFixed(2)}</td>
                  <td className="action-buttons">
                    <button onClick={() => onEditClick(exp)} className="btn-small">
                      Edit
                    </button>
                    <button
                      onClick={() => onDeleteClick(exp.expenseId)}
                      className="btn-small btn-danger"
                    >
                      Delete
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