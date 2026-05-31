import { useState, useEffect } from 'react';
import api from '../api/api.js';

export default function UsersTab({ currentUser }) {
  const [users, setUsers] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('MEMBER');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data.data.users);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load users');
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      await api.post('/users', { name, email, password, role });
      setMessage('User added successfully');
      setName('');
      setEmail('');
      setPassword('');
      setRole('MEMBER');
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this user from the organization?')) return;
    setError('');
    setMessage('');

    try {
      await api.delete(`/users/${userId}`);
      setMessage('User removed successfully');
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete user');
    }
  };

  return (
    <div className="tab-container">
      <h3>Manage Organization Users</h3>
      <p className="subtitle">Only administrators can add or remove users in <strong>{currentUser.organization}</strong></p>

      {error && <div className="error-alert">{error}</div>}
      {message && <div className="success-alert">{message}</div>}

      <div className="tab-layout">
        <div className="tab-form-section">
          <h4>Add New User</h4>
          <form onSubmit={handleCreateUser}>
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Name"
              />
            </div>
            
            <div className="form-group">
              <label>Email</label>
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
              <label>Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)} className="form-select">
                <option value="MEMBER">MEMBER</option>
                <option value="MANAGER">MANAGER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? 'Adding...' : 'Add User'}
            </button>
          </form>
        </div>

        <div className="tab-list-section">
          <h4>Team Members</h4>
          <div className="table-responsive">
            <table className="user-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`badge badge-role-${user.role.toLowerCase()}`}>{user.role}</span>
                    </td>
                    <td>
                      {user._id === currentUser.id ? (
                        <span className="text-muted">You</span>
                      ) : (
                        <button
                          onClick={() => handleDeleteUser(user._id)}
                          className="btn-icon btn-icon-danger"
                          title="Remove User"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
