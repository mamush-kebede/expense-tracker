import { useState } from 'react';

function Auth({ onLoginSuccess }) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = isRegisterMode
      ? 'http://localhost:8080/api/users/register'
      : 'http://localhost:8080/api/users/login';

    const payload = isRegisterMode
      ? { username: username.trim(), email: email.trim(), passwordHash: password }
      : { email: email.trim(), password };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const userData = await response.json();
        onLoginSuccess(userData);
      } else {
        const errorMessage = await response.text();
        setError(errorMessage || 'Authentication failed');
      }
    } catch (err) {
      setError('Cannot connect to server. Ensure Spring Boot is running on port 8080.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="card auth-card">
        <div className="auth-header">
          <h1>Expense Tracker</h1>
          <p className="subtitle">
            {isRegisterMode
              ? 'Create an account to manage your monthly budgets'
              : 'Sign in to view your personal dashboard'}
          </p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          {isRegisterMode && (
            <label className="form-group">
              <span>Username</span>
              <input
                type="text"
                placeholder="e.g., alex_dev"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </label>
          )}

          <label className="form-group">
            <span>Email Address</span>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="form-group">
            <span>Password</span>
            <input
              type="password"
              placeholder="Min 4 characters"
              minLength={4}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <button type="submit" disabled={loading} className="btn-primary auth-submit">
            {loading ? 'Please wait...' : isRegisterMode ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p className="auth-footer">
          {isRegisterMode ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => {
              setIsRegisterMode(!isRegisterMode);
              setError('');
            }}
            className="auth-toggle-btn"
          >
            {isRegisterMode ? 'Log In' : 'Sign Up'}
          </button>
        </p>
      </div>
    </div>
  );
}

export default Auth;