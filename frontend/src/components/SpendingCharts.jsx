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

const CHART_COLORS = ['#2f6f5e', '#d97706', '#3b82f6', '#8b5cf6', '#db2777', '#0d9488', '#dc2626'];

const WARM_TOOLTIP_STYLE = {
  backgroundColor: '#fcfaf5',
  border: '1px solid #d6cfc2',
  borderRadius: '8px',
  color: '#1c1917'
};

function SpendingCharts({ selectedMonth, pieData, categoryStats }) {
  return (
    <section className="section">
      <h2>Spending Analytics ({selectedMonth})</h2>
      <div className="charts-grid">
        <div className="card">
          <h3>Spending by Category</h3>
          {pieData.length === 0 ? (
            <p className="empty-state">No expenses recorded for {selectedMonth}.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  label={({ name, value }) => `${name}: $${value.toFixed(0)}`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={WARM_TOOLTIP_STYLE}
                  formatter={(value) => `$${Number(value).toFixed(2)}`}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h3>Budget vs. Actual Spent</h3>
          {categoryStats.length === 0 ? (
            <p className="empty-state">Add a budget category to compare limits.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={categoryStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5dfd3" />
                <XAxis dataKey="name" stroke="#57534e" />
                <YAxis stroke="#57534e" />
                <Tooltip
                  contentStyle={WARM_TOOLTIP_STYLE}
                  cursor={{ fill: 'rgba(47, 111, 94, 0.07)' }}
                  formatter={(value) => `$${Number(value).toFixed(2)}`}
                />
                <Legend />
                <Bar dataKey="Budget" fill="#c7bfb0" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Spent" fill="#2f6f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </section>
  );
}

export default SpendingCharts;