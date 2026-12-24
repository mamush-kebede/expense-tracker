import { useState, useEffect } from 'react';

function Auth({ onLoginSuccess, initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register' | 'forgot' | 'reset'
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
   useEffect(() => {
    setMode(initialMode);
    setError('');
    setInfoMessage('');
  }, [initialMode]);

  const switchMode = (newMode) => {
    setMode(newMode);
    setError('');
    setInfoMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setLoading(true);

    try {
      if (mode === 'forgot') {
        const res = await fetch('http://localhost:8080/api/users/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim() })
        });
        if (res.ok) {
          const data = await res.json();
          setResetToken(data.resetToken || '');
          setInfoMessage(
            `Reset code generated: ${data.resetToken} (valid for 15 mins). Enter your new password below.`
          );
          setMode('reset');
          setPassword('');
        } else {
          setError((await res.text()) || 'Unable to generate reset code.');
        }
        return;
      }

      if (mode === 'reset') {
        const res = await fetch('http://localhost:8080/api/users/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: resetToken.trim(), newPassword: password })
        });
        if (res.ok) {
          setInfoMessage('Password reset successful! Please sign in with your new password.');
          setPassword('');
          setResetToken('');
          setMode('login');
        } else {
          setError((await res.text()) || 'Invalid or expired reset code.');
        }
        return;
      }

      const endpoint =
        mode === 'register'
          ? 'http://localhost:8080/api/users/register'
          : 'http://localhost:8080/api/users/login';

      const payload =
        mode === 'register'
          ? { username: username.trim(), email: email.trim(), passwordHash: password }
          : { email: email.trim(), password };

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
            {mode === 'register' && 'Create an account to manage your monthly budgets'}
            {mode === 'login' && 'Use your own email and password to sign in and view your personal dashboard'}
            {mode === 'forgot' && 'Enter your email to generate a password reset code'}
            {mode === 'reset' && 'Enter your reset code and choose a new password'}
          </p>
        </div>
        {error && <div className="auth-error">{error}</div>}
        {infoMessage && <div className="auth-success">{infoMessage}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'register' && (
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

          {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
            <label className="form-group">
              <span>Email Address</span>
              <input
                type="email"
                placeholder=""
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
          )}

          {mode === 'reset' && (
            <label className="form-group">
              <span>Reset Code</span>
              <input
                type="text"
                placeholder=""
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                required
              />
            </label>
          )}

          {(mode === 'login' || mode === 'register' || mode === 'reset') && (
            <div className="form-group">
              <div className="label-row">
                <span>{mode === 'reset' ? 'New Password' : 'Password'}</span>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="forgot-link-btn"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                type="password"
                placeholder=""
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary auth-submit">
            {loading
              ? 'Please wait...'
              : mode === 'register'
              ? 'Create Account'
              : mode === 'forgot'
              ? 'Send Reset Code'
              : mode === 'reset'
              ? 'Update Password'
              : 'Sign In'}
          </button>
        </form>

        <p className="auth-footer">
          {mode === 'login' ? (
            <>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => switchMode('register')}
                className="auth-toggle-btn"
              >
                Sign Up
              </button>
            </>
          ) : (
            <>
              Remembered your password?{' '}
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="auth-toggle-btn"
              >
                Back to Sign In
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

export default Auth;