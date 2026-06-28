import React, { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import { CheckIcon, AlertCircleIcon, InfoIcon } from './components/Icons';
import './App.css';

function App() {
  const [user, setUser] = useState(() => {
    const session = localStorage.getItem('horizon_session');
    if (session) {
      try {
        return JSON.parse(session);
      } catch (err) {
        localStorage.removeItem('horizon_session');
      }
    }
    return null;
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  const navigate = useNavigate();

  // Show Toast Alert helper
  const showToast = (message, type = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    // Auto dismiss after 3 seconds
    setTimeout(() => {
      removeToast(id);
    }, 3000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Authentication submit handler
  const handleLogin = (email, password, rememberMe) => {
    setIsLoading(true);
    setError('');

    // Simulate login latency
    setTimeout(() => {
      if (email === 'admin@example.com' && password === 'password123') {
        const userData = { email, lastLogin: new Date().toISOString() };
        setUser(userData);
        
        if (rememberMe) {
          localStorage.setItem('horizon_session', JSON.stringify(userData));
        }
        
        showToast('Logged in successfully!', 'success');
        navigate('/dashboard', { state: { email } });
      } else {
        setError('Invalid email or password. Please try again.');
        showToast('Authentication failed', 'danger');
      }
      setIsLoading(false);
    }, 1000);
  };

  // Log out session handler
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('horizon_session');
    showToast('Signed out of Horizon Portal', 'info');
    navigate('/');
  };

  // Helper to select icon based on toast type
  const getToastIcon = (type) => {
    switch (type) {
      case 'danger':
        return <AlertCircleIcon size={16} className="toast-icon" />;
      case 'info':
        return <InfoIcon size={16} className="toast-icon" />;
      case 'success':
      default:
        return <CheckIcon size={16} className="toast-icon" />;
    }
  };

  return (
    <>
      {/* Routes Wrapper */}
      <Routes>
        <Route 
          path="/" 
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LoginPage onLogin={handleLogin} error={error} isLoading={isLoading} />
            )
          } 
        />
        <Route 
          path="/dashboard" 
          element={
            user ? (
              <DashboardPage user={user} onLogout={handleLogout} showToast={showToast} />
            ) : (
              <Navigate to="/" replace />
            )
          } 
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Global Toasts Container */}
      {toasts.length > 0 && (
        <div className="toast-container">
          {toasts.map((toast) => (
            <div key={toast.id} className={`toast toast-${toast.type}`}>
              {getToastIcon(toast.type)}
              <div className="toast-message">{toast.message}</div>
              <button className="toast-close" onClick={() => removeToast(toast.id)}>
                &times;
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export default App;
