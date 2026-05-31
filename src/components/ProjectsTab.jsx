import { useState, useEffect } from 'react';
import api from '../api/api.js';

export default function ProjectsTab({ currentUser }) {
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const isManagement = ['ADMIN', 'MANAGER'].includes(currentUser.role);

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data.data.projects);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load projects');
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      await api.post('/projects', { name, description });
      setMessage('Project created successfully');
      setName('');
      setDescription('');
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  const handleStartEdit = (project) => {
    setEditingId(project._id);
    setEditName(project.name);
    setEditDescription(project.description || '');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      await api.put(`/projects/${editingId}`, { name: editName, description: editDescription });
      setMessage('Project updated successfully');
      setEditingId(null);
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update project');
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Are you sure you want to delete this project? This will not delete its tasks but will unlink them.')) return;
    setError('');
    setMessage('');

    try {
      await api.delete(`/projects/${projectId}`);
      setMessage('Project deleted successfully');
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete project');
    }
  };

  return (
    <div className="tab-container">
      <h3>Projects</h3>
      <p className="subtitle">Collaborate on team-wide projects in <strong>{currentUser.organization}</strong></p>

      {error && <div className="error-alert">{error}</div>}
      {message && <div className="success-alert">{message}</div>}

      <div className="tab-layout">
        {isManagement && (
          <div className="tab-form-section">
            <h4>{editingId ? 'Edit Project' : 'New Project'}</h4>
            {editingId ? (
              <form onSubmit={handleUpdateProject}>
                <div className="form-group">
                  <label>Project Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    rows="3"
                  />
                </div>

                <div className="btn-group">
                  <button type="submit" className="btn btn-primary">Update</button>
                  <button type="button" onClick={handleCancelEdit} className="btn btn-secondary">Cancel</button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleCreateProject}>
                <div className="form-group">
                  <label>Project Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Name"
                  />
                </div>
                
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Description"
                    rows="3"
                  />
                </div>

                <button type="submit" disabled={loading} className="btn btn-primary">
                  {loading ? 'Creating...' : 'Create Project'}
                </button>
              </form>
            )}
          </div>
        )}

        <div className="tab-list-section" style={{ flex: isManagement ? '1.5' : '1' }}>
          <h4>Active Projects</h4>
          {projects.length === 0 ? (
            <p className="text-muted">No active projects found.</p>
          ) : (
            <div className="project-grid">
              {projects.map((project) => (
                <div key={project._id} className="project-card">
                  <div className="project-card-header">
                    <h5>{project.name}</h5>
                    {isManagement && (
                      <div className="project-card-actions">
                        <button onClick={() => handleStartEdit(project)} className="btn-icon" title="Edit Project">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                        </button>
                        <button onClick={() => handleDeleteProject(project._id)} className="btn-icon btn-icon-danger" title="Delete Project">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="project-desc">{project.description || 'No description provided.'}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
