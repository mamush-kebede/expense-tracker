import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';

const CHART_COLORS = [
  '#1e3a5f', // Deep Slate Navy
  '#2b6cb0', // Cobalt Blue
  '#0d9488', // Modern Teal
  '#6366f1', // Soft Indigo
  '#d97706', // Warm Amber
  '#64748b'  // Cool Slate
];

const WARM_TOOLTIP_STYLE = {
  backgroundColor: '#fcfaf5',
  border: '1px solid #d6cfc2',
  borderRadius: '8px',
  color: '#1c1917'
};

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

function SpendingCharts({ selectedMonth, pieData, categoryStats }) {
  const formattedMonth = formatMonthLabel(selectedMonth);
  const totalSpending = pieData.reduce((sum, item) => sum + Number(item.value || 0), 0);

  const sortedBreakdown = [...pieData]
    .map((item, index) => ({
      ...item,
      displayName: formatCategoryName(item.name),
      color: CHART_COLORS[index % CHART_COLORS.length],
      percentage: totalSpending > 0 ? ((Number(item.value) / totalSpending) * 100).toFixed(1) : '0.0'
    }))
    .sort((a, b) => Number(b.value) - Number(a.value));

  const formattedCategoryStats = categoryStats.map((stat) => ({
    ...stat,
    displayName: formatCategoryName(stat.name)
  }));

  return (
    <section className="section">
      <div className="section-header-left">
        <h2>Spending Analytics — {formattedMonth}</h2>
      </div>

      <div className="charts-grid">
        <div className="card">
          <h3 className="card-title-left">Spending by Category</h3>
          {pieData.length === 0 ? (
            <p className="empty-state">No expenses recorded for {formattedMonth}.</p>
          ) : (
            <div className="donut-breakdown-layout">
              <div className="donut-wrapper">
                <ResponsiveContainer width={160} height={160}>
                  <PieChart>
                    <Pie
                      data={sortedBreakdown}
                      dataKey="value"
                      nameKey="displayName"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={74}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {sortedBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={WARM_TOOLTIP_STYLE}
                      formatter={(value) =>
                        `$${Number(value).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}`
                      }
                    />
                  </PieChart>
                </ResponsiveContainer>

                <div className="donut-center-label">
                  <span className="donut-center-title">Total<br />spending</span>
                  <span className="donut-center-amount">
                    ${totalSpending.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </span>
                </div>
              </div>

              <ul className="category-breakdown-list">
                {sortedBreakdown.map((item) => (
                  <li key={item.name} className="category-breakdown-row">
                    <div className="category-breakdown-left">
                      <span
                        className="category-dot"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="category-name">{item.displayName}</span>
                    </div>
                    <div className="category-breakdown-right">
                      <span className="category-amount">
                        ${Number(item.value).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </span>
                      <span className="category-percent">({item.percentage}%)</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="card-title-left">Budget vs. Actual Spent</h3>
          {formattedCategoryStats.length === 0 ? (
            <p className="empty-state">Add a budget category to compare limits.</p>
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={formattedCategoryStats}
                margin={{ top: 5, right: 16, left: 4, bottom: 45 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5dfd3" />
                <XAxis
                  dataKey="displayName"
                  stroke="#57534e"
                  interval={0}
                  angle={-30}
                  textAnchor="end"
                  height={75}
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  stroke="#57534e"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(value) => `$${value.toLocaleString()}`}
                />
                <Tooltip
                  contentStyle={WARM_TOOLTIP_STYLE}
                  cursor={{ fill: 'rgba(47, 111, 94, 0.07)' }}
                  formatter={(value) =>
                    `$${Number(value).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}`
                  }
                />
                <Legend
                  verticalAlign="top"
                  align="right"
                  iconType="circle"
                  wrapperStyle={{ paddingBottom: '12px', fontSize: '12px' }}
                />
               <Bar dataKey="Budget" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
<Bar dataKey="Spent" fill="#1e3a5f" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </section>
  );
}

export default SpendingCharts;