import React, { useState } from 'react';
import { MailIcon, LockIcon, EyeIcon, EyeOffIcon, LoadingSpinner, AlertCircleIcon } from '../components/Icons';

export default function LoginPage({ onLogin, error, isLoading }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState('');

  const validateEmail = (val) => {
    return /\S+@\S+\.\S+/.test(val);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    if (!email || !password) {
      setValidationError('Please enter both email and password.');
      return;
    }

    if (!validateEmail(email)) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters long.');
      return;
    }

    onLogin(email, password, rememberMe);
  };

  const handleFillDemo = () => {
    setEmail('admin@example.com');
    setPassword('password123');
    setValidationError('');
  };

  return (
    <div className="login-page-wrapper">
      <div className="simple-login-card">
        <div className="login-card-header">
          <div className="portal-logo">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" />
              <path d="M2 17L12 22L22 17" />
              <path d="M2 12L12 17L22 12" />
            </svg>
            <span>Horizon Portal</span>
          </div>
          <p>Enter your credentials to access the admin dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="simple-login-form">
          {(error || validationError) && (
            <div className="form-alert alert-danger">
              <AlertCircleIcon size={16} />
              <span>{error || validationError}</span>
            </div>
          )}

          <div className="simple-form-group">
            <label htmlFor="email">Email Address</label>
            <div className="icon-input-container">
              <MailIcon className="inner-icon" size={16} />
              <input
                id="email"
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="simple-form-group">
            <div className="form-group-header">
              <label htmlFor="password">Password</label>
            </div>
            <div className="icon-input-container">
              <LockIcon className="inner-icon" size={16} />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="password123"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
              <button
                type="button"
                className="eye-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex="-1"
              >
                {showPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
              </button>
            </div>
          </div>

          <div className="remember-row">
            <label className="simple-checkbox-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isLoading}
              />
              <span>Remember this session</span>
            </label>
          </div>

          <button type="submit" className="simple-submit-btn" disabled={isLoading}>
            {isLoading ? (
              <>
                <LoadingSpinner size={16} />
                <span>Logging in...</span>
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="simple-demo-box">
          <div className="demo-box-header">
            <span>Demo Account credentials</span>
            <button type="button" onClick={handleFillDemo} disabled={isLoading}>
              Auto-fill
            </button>
          </div>
          <div className="demo-box-body">
            <div><span>Email:</span> <code>admin@example.com</code></div>
            <div><span>Password:</span> <code>password123</code></div>
          </div>
        </div>
      </div>
    </div>
  );
}
