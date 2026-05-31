import { useState } from 'react';
import api, { setAccessToken } from '../api/api.js';

export default function Register({ onAuthSuccess, toggleAuthView }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [organization, setOrganization] = useState('');
  const [role, setRole] = useState('MEMBER');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/register', {
        name,
        email,
        password,
        organization,
        role
      });

      const { user, tokens } = res.data.data;
      setAccessToken(tokens.access_token);
      localStorage.setItem('refresh_token', tokens.refresh_token);
      onAuthSuccess(user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <h2>Create Account</h2>
      <p>Sign up to track and collaborate on tasks</p>
      
      {error && <div className="error-alert">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Name"
          />
        </div>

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
            minLength={6}
          />
        </div>

        <div className="form-group">
          <label>Organization Name</label>
          <input
            type="text"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            required
            placeholder="Organization"
          />
        </div>

        <div className="form-group">
          <label>Your Role</label>
          <select value={role} onChange={(e) => setRole(e.target.value)} className="form-select">
            <option value="MEMBER">MEMBER (View & edit assigned tasks)</option>
            <option value="MANAGER">MANAGER (Manage projects and tasks)</option>
            <option value="ADMIN">ADMIN (Full organization control)</option>
          </select>
        </div>
        
        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? 'Creating account...' : 'Sign Up'}
        </button>
      </form>
      
      <div className="auth-footer">
        Already have an account? <button onClick={toggleAuthView}>Log in here</button>
      </div>
    </div>
  );
}
