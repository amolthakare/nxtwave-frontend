import { useState } from 'react';
import TasksTab from './TasksTab.jsx';
import ProjectsTab from './ProjectsTab.jsx';
import UsersTab from './UsersTab.jsx';
import api, { setAccessToken } from '../api/api.js';

export default function Dashboard({ currentUser, onLogout }) {
  const [activeTab, setActiveTab] = useState('tasks');

  const handleLogout = async () => {
    const refreshToken = localStorage.getItem('refresh_token');
    if (refreshToken) {
      try {
        await api.post('/auth/logout', { refresh_token: refreshToken });
      } catch (err) {
        console.error('Logout error:', err.message);
      }
    }
    
    // Clear credentials locally
    localStorage.removeItem('refresh_token');
    setAccessToken('');
    onLogout();
  };

  return (
    <div className="dashboard-container">
      {/* Top Header Section */}
      <header className="dashboard-header">
        <div className="header-logo">
          <h1>Team Task Tracker</h1>
        </div>
        <div className="header-user-profile">
          <div className="user-details">
            <span className="user-name">{currentUser.name}</span>
            <span className="user-org">{currentUser.organization} • <strong>{currentUser.role}</strong></span>
          </div>
          <button onClick={handleLogout} className="btn btn-secondary btn-sm">
            Logout
          </button>
        </div>
      </header>

      {/* Tabs Navigation Bar */}
      <nav className="dashboard-nav">
        <button
          onClick={() => setActiveTab('tasks')}
          className={`nav-item ${activeTab === 'tasks' ? 'active' : ''}`}
        >
          Tasks
        </button>
        <button
          onClick={() => setActiveTab('projects')}
          className={`nav-item ${activeTab === 'projects' ? 'active' : ''}`}
        >
          Projects
        </button>
        {currentUser.role === 'ADMIN' && (
          <button
            onClick={() => setActiveTab('users')}
            className={`nav-item ${activeTab === 'users' ? 'active' : ''}`}
          >
            Users
          </button>
        )}
      </nav>

      {/* Main Tab Viewport */}
      <main className="dashboard-main-view">
        {activeTab === 'tasks' && <TasksTab currentUser={currentUser} />}
        {activeTab === 'projects' && <ProjectsTab currentUser={currentUser} />}
        {activeTab === 'users' && currentUser.role === 'ADMIN' && (
          <UsersTab currentUser={currentUser} />
        )}
      </main>
    </div>
  );
}
