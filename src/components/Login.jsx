import { useState } from 'react';
import api, { setAccessToken } from '../api/api.js';

export default function Login({ onAuthSuccess, toggleAuthView }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { email, password });

      const { user, tokens } = res.data.data;
      setAccessToken(tokens.access_token);
      localStorage.setItem('refresh_token', tokens.refresh_token);
      onAuthSuccess(user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <h2>Welcome Back</h2>
      <p>Log in to access your team tasks</p>
      
      {error && <div className="error-alert">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="Email"
          />
        </div>
        
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Password"
          />
        </div>
        
        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? 'Logging in...' : 'Log In'}
        </button>
      </form>
      
      <div className="auth-footer">
        Don't have an account? <button onClick={toggleAuthView}>Register here</button>
      </div>
    </div>
  );
}
