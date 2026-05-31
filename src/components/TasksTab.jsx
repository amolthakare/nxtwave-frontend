import { useState, useEffect } from 'react';
import api from '../api/api.js';

const STATUS_COLUMNS = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'BLOCKED', 'DONE'];

const TRANSITION_ACTIONS = {
  TODO: [
    { label: 'Start Work', target: 'IN_PROGRESS' },
    { label: 'Block', target: 'BLOCKED' }
  ],
  IN_PROGRESS: [
    { label: 'Submit for Review', target: 'IN_REVIEW' },
    { label: 'Block', target: 'BLOCKED' }
  ],
  IN_REVIEW: [
    { label: 'Mark Done', target: 'DONE' },
    { label: 'Block', target: 'BLOCKED' }
  ],
  BLOCKED: [
    { label: 'Reset to Todo', target: 'TODO' },
    { label: 'Restart Work', target: 'IN_PROGRESS' },
    { label: 'Submit for Review', target: 'IN_REVIEW' }
  ],
  DONE: [] // no transitions out of done
};

export default function TasksTab({ currentUser }) {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);

  // Filter and pagination states
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTasks, setTotalTasks] = useState(0);

  // Form modal states
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [assignee, setAssignee] = useState('');
  const [project, setProject] = useState('');
  const [dueDate, setDueDate] = useState('');

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const isManagement = ['ADMIN', 'MANAGER'].includes(currentUser.role);

  const fetchTasks = async () => {
    try {
      let endpoint = `/tasks?page=${page}&limit=5`;
      if (priorityFilter !== 'all') endpoint += `&priority=${priorityFilter}`;
      if (statusFilter !== 'all') endpoint += `&status=${statusFilter}`;
      if (assigneeFilter !== 'all') endpoint += `&assignee=${assigneeFilter}`;

      const res = await api.get(endpoint);
      setTasks(res.data.data.tasks);
      setTotalPages(res.data.data.pagination.pages);
      setTotalTasks(res.data.data.pagination.total);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch tasks');
    }
  };

  const fetchUsersAndProjects = async () => {
    try {
      if (isManagement) {
        const usersRes = await api.get('/users');
        setUsers(usersRes.data.data.users);
      } else {
        setUsers([currentUser]);
      }

      const projectsRes = await api.get('/projects');
      setProjects(projectsRes.data.data.projects);
    } catch (err) {
      console.error('Failed to load helpers:', err.message);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [page, priorityFilter, statusFilter, assigneeFilter]);

  useEffect(() => {
    fetchUsersAndProjects();
  }, []);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setTitle('');
    setDescription('');
    setPriority('MEDIUM');
    setAssignee(users[0]?._id || users[0]?.id || '');
    setProject(projects[0]?._id || '');
    setDueDate('');
    setError('');
    setShowModal(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description || '');
    setPriority(task.priority);
    setAssignee(task.assignee?._id || task.assignee || '');
    setProject(task.project?._id || task.project || '');
    setDueDate(task.due_date ? new Date(task.due_date).toISOString().split('T')[0] : '');
    setError('');
    setShowModal(true);
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const payload = {
      title,
      description,
      priority,
      assignee,
      project: project || null,
      due_date: dueDate ? new Date(dueDate).toISOString() : null
    };

    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, payload);
        setMessage('Task updated successfully');
      } else {
        await api.post('/tasks', payload);
        setMessage('Task created successfully');
      }
      setShowModal(false);
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save task');
    }
  };

  const handleStatusTransition = async (taskId, targetStatus) => {
    setError('');
    setMessage('');
    try {
      await api.put(`/tasks/${taskId}`, { status: targetStatus });
      setMessage(`Task status advanced to ${targetStatus}`);
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Status transition failed');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task permanently?')) return;
    setError('');
    setMessage('');

    try {
      await api.delete(`/tasks/${taskId}`);
      setMessage('Task deleted successfully');
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete task');
    }
  };

  const canTransition = (task) => {
    const isAssignee = (task.assignee?._id || task.assignee) === (currentUser.id || currentUser._id);
    return isAssignee || isManagement;
  };

  return (
    <div className="tasks-tab-container">
      <div className="tasks-header">
        <div>
          <h3>Task Board</h3>
          <p className="subtitle">Track and progress team tasks ({totalTasks} total)</p>
        </div>
        {isManagement && (
          <button onClick={handleOpenCreate} className="btn btn-primary">
            + New Task
          </button>
        )}
      </div>

      {error && <div className="error-alert">{error}</div>}
      {message && <div className="success-alert">{message}</div>}

      {/* Clean Filters Layout */}
      <div className="filters-bar">
        <div className="filter-group">
          <label>Priority</label>
          <select value={priorityFilter} onChange={(e) => { setPriorityFilter(e.target.value); setPage(1); }}>
            <option value="all">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Status</label>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="all">All Statuses</option>
            {STATUS_COLUMNS.map(col => (
              <option key={col} value={col}>{col.replace('_', ' ')}</option>
            ))}
          </select>
        </div>

        {isManagement && (
          <div className="filter-group">
            <label>Assignee</label>
            <select value={assigneeFilter} onChange={(e) => { setAssigneeFilter(e.target.value); setPage(1); }}>
              <option value="all">All Members</option>
              {users.map(u => (
                <option key={u._id || u.id} value={u._id || u.id}>{u.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Kanban Board Container */}
      <div className="kanban-board">
        {STATUS_COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col);
          return (
            <div key={col} className="kanban-column">
              <div className="column-header">
                <h4>{col.replace('_', ' ')}</h4>
                <span className="column-count">{colTasks.length}</span>
              </div>
              <div className="column-tasks">
                {colTasks.length === 0 ? (
                  <div className="empty-column-placeholder">No tasks</div>
                ) : (
                  colTasks.map((task) => (
                    <div key={task._id} className="task-card">
                      <div className="task-card-top">
                        <span className={`badge-priority priority-${task.priority.toLowerCase()}`}>
                          {task.priority}
                        </span>
                        {isManagement && (
                          <div className="task-actions">
                            <button onClick={() => handleOpenEdit(task)} className="btn-icon" title="Edit Task">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                            </button>
                            <button onClick={() => handleDeleteTask(task._id)} className="btn-icon btn-icon-danger" title="Delete Task">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                            </button>
                          </div>
                        )}
                      </div>
                      <h5 className="task-title">{task.title}</h5>
                      <p className="task-description">{task.description}</p>
                      
                      {task.project && (
                        <div className="task-meta-item">
                          <strong>Proj:</strong> {task.project.name}
                        </div>
                      )}
                      
                      <div className="task-card-footer">
                        <div className="task-assignee">
                          <strong>Assigned:</strong> {task.assignee?.name || 'Unassigned'}
                        </div>
                        {task.due_date && (
                          <div className="task-date">
                            <strong>Due:</strong> {new Date(task.due_date).toLocaleDateString()}
                          </div>
                        )}
                      </div>

                      {/* Transition buttons styled cleanly */}
                      {canTransition(task) && TRANSITION_ACTIONS[task.status].length > 0 && (
                        <div className="task-transitions">
                          {TRANSITION_ACTIONS[task.status].map((action) => (
                            <button
                              key={action.target}
                              onClick={() => handleStatusTransition(task._id, action.target)}
                              className={`btn-transition btn-transition-${action.target.toLowerCase()}`}
                            >
                              {action.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Clean, Simple Pagination Controls */}
      <div className="pagination">
        <button
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1}
          className="btn btn-secondary"
        >
          Previous
        </button>
        <span className="pagination-info">
          Page {page} of {totalPages || 1}
        </span>
        <button
          onClick={() => setPage(p => Math.min(totalPages, p + 1))}
          disabled={page === totalPages || totalPages === 0}
          className="btn btn-secondary"
        >
          Next
        </button>
      </div>

      {/* Task Creation/Editing Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h4>{editingTask ? 'Edit Task' : 'Create New Task'}</h4>
            <form onSubmit={handleSaveTask}>
              <div className="form-group">
                <label>Task Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="Title"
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

              <div className="form-group-row">
                <div className="form-group">
                  <label>Priority</label>
                  <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Assignee</label>
                  <select value={assignee} onChange={(e) => setAssignee(e.target.value)} required>
                    {users.map(u => (
                      <option key={u._id || u.id} value={u._id || u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group-row">
                <div className="form-group">
                  <label>Project</label>
                  <select value={project} onChange={(e) => setProject(e.target.value)}>
                    <option value="">No Project</option>
                    {projects.map(p => (
                      <option key={p._id} value={p._id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Due Date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="btn-group">
                <button type="submit" className="btn btn-primary">
                  {editingTask ? 'Save Changes' : 'Create Task'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
