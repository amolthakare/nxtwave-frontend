import { useState, useEffect } from 'react';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import Dashboard from './components/Dashboard.jsx';
import api, { setAccessToken } from './api/api.js';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authView, setAuthView] = useState('login'); // 'login' or 'register'
  const [loading, setLoading] = useState(true);

  // Attempt auto-login on startup by rotating current refresh token
  useEffect(() => {
    const autoLogin = async () => {
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const res = await api.post('/auth/refresh', {
            refresh_token: refreshToken
          });

          const { access_token, refresh_token } = res.data.data.tokens;
          
          setAccessToken(access_token);
          localStorage.setItem('refresh_token', refresh_token);

          // decode user details from access token
          const payloadBase64 = access_token.split('.')[1];
          const payload = JSON.parse(atob(payloadBase64));
          
          setCurrentUser({
            id: payload.id,
            name: payload.name,
            email: payload.email,
            organization: payload.organization,
            role: payload.role
          });
        } catch (err) {
          console.error('Auto login failed:', err.message);
          localStorage.removeItem('refresh_token');
        }
      }
      setLoading(false);
    };

    autoLogin();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <p>Loading Team Tracker...</p>
      </div>
    );
  }

  return (
    <div className="app-root-container">
      {currentUser ? (
        <Dashboard
          currentUser={currentUser}
          onLogout={() => setCurrentUser(null)}
        />
      ) : (
        <div className="auth-outer-container">
          {authView === 'login' ? (
            <Login
              onAuthSuccess={(user) => setCurrentUser(user)}
              toggleAuthView={() => setAuthView('register')}
            />
          ) : (
            <Register
              onAuthSuccess={(user) => setCurrentUser(user)}
              toggleAuthView={() => setAuthView('login')}
            />
          )}
        </div>
      )}
    </div>
  );
}
