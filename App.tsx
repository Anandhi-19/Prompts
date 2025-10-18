import React, { useState } from 'react';
import LoginPage from './components/LoginPage';
import MainPage from './components/MainPage';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    // Check for auth status in localStorage on initial load
    return localStorage.getItem('aspvion_auth_status') === 'true';
  });

  const handleLogin = () => {
    localStorage.setItem('aspvion_auth_status', 'true');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('aspvion_auth_status');
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return <MainPage onLogout={handleLogout} />;
};

export default App;
