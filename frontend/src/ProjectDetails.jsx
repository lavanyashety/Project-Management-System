import { Fragment, useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import ConfirmationModal from './component/ConfirmationModal';
import { getMembers } from './api/projectTasksApi';
import { fetchProjects } from './slices/projectSlice';
import { fetchTasks, addTask, editTask, removeTask, addTaskComment } from './slices/taskSlice';

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const projects = useSelector((state) => state.projects?.data) || [];
  const tasks = useSelector((state) => state.tasks?.tasks) || [];
  const user = useSelector((state) => state.auth?.user);
  const [members, setMembers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [projectName, setProjectName] = useState('');
  const [commentDrafts, setCommentDrafts] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [taskActionMessage, setTaskActionMessage] = useState('');
  const [taskActionError, setTaskActionError] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'todo',
    deadline: '',
    assignedTo: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const styles = {
    page: {
      minHeight: '100vh',
      width: '100%',
      display: 'flex',
      background:
        'radial-gradient(circle at top left, rgba(99,102,241,0.18), transparent 55%), linear-gradient(180deg, #eef1f7 0%, #e4e8f1 100%)',
      color: '#1f2937',
      fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif'
    },
    sidebar: {
      width: '260px',
      minHeight: '100vh',
      background:
        'linear-gradient(180deg, #2b4a9d 0%, #1e3a8a 50%, #1e40af 100%)',
      color: '#e5e7eb',
      padding: '28px 20px',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      gap: '22px',
      boxShadow: '12px 0 30px rgba(15, 23, 42, 0.25)'
    },
    profile: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    avatar: {
      width: '52px',
      height: '52px',
      borderRadius: '50%',
      background: 'rgba(255,255,255,0.2)',
      border: '2px solid rgba(255,255,255,0.4)'
    },
    profileText: {
      display: 'flex',
      flexDirection: 'column',
      gap: '4px'
    },
    navItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      padding: '10px 12px',
      borderRadius: '10px',
      background: 'rgba(255,255,255,0.08)',
      fontWeight: 600
    },
    navMuted: {
      background: 'transparent',
      fontWeight: 500,
      opacity: 0.85
    },
    main: {
      flex: 1,
      padding: '26px 32px 40px',
      boxSizing: 'border-box'
    },
    headerRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: '16px',
      marginBottom: '18px'
    },
    title: {
      fontSize: '26px',
      fontWeight: 700,
      margin: 0
    },
    breadcrumb: {
      color: '#6b7280',
      fontSize: '13px'
    },
    statusPill: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      background: '#cfe4df',
      color: '#1f2937',
      padding: '6px 12px',
      borderRadius: '999px',
      fontSize: '12px',
      fontWeight: 600,
      marginTop: '10px'
    },
    actionRow: {
      display: 'flex',
      gap: '10px',
      flexWrap: 'wrap'
    },
    actionBtn: {
      background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
      border: 'none',
      color: '#f8fafc',
      fontWeight: 600,
      borderRadius: '10px',
      padding: '8px 14px',
      cursor: 'pointer',
      boxShadow: '0 8px 16px rgba(37, 99, 235, 0.3)'
    },
    secondaryBtn: {
      background: 'linear-gradient(135deg, #f97316, #ea580c)'
    },
    ghostBtn: {
      background: 'rgba(148, 163, 184, 0.2)',
      color: '#1f2937'
    },
    cardsRow: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '14px',
      marginBottom: '18px'
    },
    statCard: {
      borderRadius: '12px',
      padding: '14px 16px',
      color: '#f8fafc',
      boxShadow: '0 16px 30px rgba(15, 23, 42, 0.18)'
    },
    cardTitle: {
      fontSize: '13px',
      opacity: 0.9,
      marginBottom: '8px'
    },
    cardValue: {
      fontSize: '26px',
      fontWeight: 700,
      margin: 0
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1.6fr) minmax(0, 0.9fr)',
      gap: '18px'
    },
    card: {
      background: 'rgba(255,255,255,0.7)',
      border: '1px solid rgba(148, 163, 184, 0.35)',
      borderRadius: '16px',
      padding: '16px',
      boxShadow: '0 20px 40px rgba(148, 163, 184, 0.25)'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      marginTop: '12px',
      color: '#1f2937'
    },
    th: {
      textAlign: 'left',
      fontSize: '12px',
      textTransform: 'uppercase',
      letterSpacing: '1px',
      color: '#6b7280',
      borderBottom: '1px solid rgba(148, 163, 184, 0.4)',
      padding: '12px 8px'
    },
    td: {
      borderBottom: '1px solid rgba(148, 163, 184, 0.25)',
      padding: '12px 8px'
    },
    form: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '10px',
      marginTop: '12px'
    },
    input: {
      background: 'rgba(15, 23, 42, 0.7)',
      border: '1px solid rgba(148, 163, 184, 0.35)',
      borderRadius: '10px',
      padding: '10px 12px',
      color: '#e2e8f0',
      outline: 'none'
    },
    select: {
      background: 'rgba(15, 23, 42, 0.7)',
      border: '1px solid rgba(148, 163, 184, 0.35)',
      borderRadius: '10px',
      padding: '10px 12px',
      color: '#e2e8f0',
      outline: 'none'
    },
    label: {
      fontSize: '12px',
      color: '#64748b',
      fontWeight: 600
    },
    badge: {
      display: 'inline-flex',
      alignItems: 'center',
      padding: '4px 8px',
      borderRadius: '999px',
      fontSize: '12px',
      fontWeight: 600,
      background: '#e2e8f0',
      color: '#1f2937'
    },
    comments: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px'
    },
    commentItem: {
      background: 'rgba(255,255,255,0.7)',
      border: '1px solid rgba(148, 163, 184, 0.35)',
      borderRadius: '8px',
      padding: '6px 8px',
      fontSize: '12px'
    },
    commentMeta: {
      fontSize: '11px',
      color: '#6b7280',
      marginBottom: '2px'
    },
    commentBox: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
      marginTop: '6px'
    },
    commentInput: {
      width: '100%',
      minHeight: '54px',
      borderRadius: '8px',
      border: '1px solid rgba(148, 163, 184, 0.45)',
      padding: '6px 8px',
      fontSize: '12px',
      fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
      resize: 'vertical',
      backgroundColor: '#ffffff',
      color: '#000000'
    },
    commentBtn: {
      alignSelf: 'flex-start',
      border: 'none',
      borderRadius: '8px',
      padding: '6px 10px',
      background: '#1d4ed8',
      color: '#fff',
      fontWeight: 600,
      cursor: 'pointer'
    },
    feedbackSuccess: {
      marginTop: '10px',
      borderRadius: '10px',
      padding: '10px 12px',
      background: 'rgba(16, 185, 129, 0.15)',
      color: '#065f46',
      border: '1px solid rgba(16, 185, 129, 0.35)',
      fontSize: '13px',
      fontWeight: 600
    },
    feedbackError: {
      marginTop: '10px',
      borderRadius: '10px',
      padding: '10px 12px',
      background: 'rgba(239, 68, 68, 0.12)',
      color: '#991b1b',
      border: '1px solid rgba(239, 68, 68, 0.35)',
      fontSize: '13px',
      fontWeight: 600
    },
    paginationContainer: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      marginTop: '16px',
      flexWrap: 'wrap'
    },
    paginationButton: {
      padding: '6px 10px',
      borderRadius: '6px',
      border: '1px solid rgba(148, 163, 184, 0.4)',
      background: '#f8fafc',
      cursor: 'pointer',
      fontWeight: 600,
      fontSize: '12px',
      transition: 'all 0.2s'
    },
    paginationButtonActive: {
      background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
      color: '#f8fafc',
      border: '1px solid #2563eb'
    },
    paginationText: {
      fontSize: '13px',
      color: '#6b7280',
      fontWeight: 500
    },
    searchBox: {
      marginBottom: '16px',
      display: 'flex',
      gap: '10px'
    }
  };

  const loadMembers = async () => {
    const res = await getMembers();
    setMembers(res.data);
  };

  useEffect(() => {
    if (id) {
      dispatch(fetchTasks(id));
    }
    loadMembers();
  }, [id]);

  useEffect(() => {
    if (!projects.length) {
      dispatch(fetchProjects());
    }
  }, [dispatch, projects.length]);

  useEffect(() => {
    const project = projects.find((p) => p._id === id);
    setProjectName(project?.title || project?.name || '');
  }, [projects, id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTaskActionMessage('');
    setTaskActionError('');
    try {
      if (editingId) {
        await dispatch(editTask({ id: editingId, data: { ...form } })).unwrap();
        setTaskActionMessage('Task updated successfully.');
      } else {
        await dispatch(addTask({ ...form, projectId: id })).unwrap();
        setTaskActionMessage('Task created and assigned successfully.');
      }
    } catch (err) {
      setTaskActionError(
        err?.response?.data?.error || err?.message || 'Failed to save task.'
      );
      return;
    }
    setForm({
      title: '',
      description: '',
      priority: 'medium',
      status: 'todo',
      deadline: '',
      assignedTo: ''
    });
    setEditingId(null);
    if (id) {
      dispatch(fetchTasks(id));
    }
  };

  const handleEdit = (task) => {
    setEditingId(task._id);
    setForm({
      title: task.title || '',
      description: task.description || '',
      priority: task.priority || 'medium',
      status: task.status || 'todo',
      deadline: task.deadline ? task.deadline.slice(0, 10) : '',
      assignedTo: task.assignedTo?._id || ''
    });
  };

  const handleDelete = (taskId) => {
    setTaskToDelete(taskId);
    setShowDeleteModal(true);
  };

  const handleConfirmDeleteTask = async () => {
    if (!taskToDelete) return;
    await dispatch(removeTask(taskToDelete));
    if (id) {
      dispatch(fetchTasks(id));
    }
    setShowDeleteModal(false);
    setTaskToDelete(null);
  };

  const handleCommentChange = (taskId, value) => {
    setCommentDrafts((prev) => ({ ...prev, [taskId]: value }));
  };

  const handleCommentSubmit = (taskId) => {
    const text = (commentDrafts[taskId] || '').trim();
    if (!text) return;
    dispatch(addTaskComment({ id: taskId, text }));
    setCommentDrafts((prev) => ({ ...prev, [taskId]: '' }));
  };

  // Filter tasks by search term
  const filteredTasks = tasks.filter((task) =>
    task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.priority?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.status?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Paginate tasks
  const totalPages = Math.ceil(filteredTasks.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedTasks = filteredTasks.slice(startIndex, endIndex);

  const { totalTasks, inProgress, done, teamCount, nearestDeadline } = useMemo(() => {
    const total = tasks.length;
    const inProg = tasks.filter((t) => t.status === 'in-progress').length;
    const completed = tasks.filter((t) => t.status === 'done').length;
    const team = members.length;
    const dates = tasks
      .filter((t) => t.deadline)
      .map((t) => new Date(t.deadline))
      .sort((a, b) => a - b);
    return {
      totalTasks: total,
      inProgress: inProg,
      done: completed,
      teamCount: team,
      nearestDeadline: dates[0] ? dates[0].toLocaleDateString() : '-'
    };
  }, [tasks, members]);

  const headerTitle = projectName || 'Project Details';
  const breadcrumbName = projectName || 'Project';

  return (
    <div style={styles.page}>
      <aside style={styles.sidebar}>
        <div style={styles.profile}>
          <div style={styles.avatar} />
          <div style={styles.profileText}>
            <strong>{user?.username || 'Manager'}</strong>
            <span style={{ fontSize: '13px', opacity: 0.85 }}>
              {user?.email || 'manager@gmail.com'}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/dashboard', { state: { section: 'dashboard' } })}
          style={styles.navItem}
        >
          Dashboard
        </button>
        <button
          type="button"
          onClick={() => navigate('/dashboard', { state: { section: 'projects' } })}
          style={{ ...styles.navItem, ...styles.navMuted }}
        >
          My Projects
        </button>
        <button
          type="button"
          onClick={() => navigate('/dashboard', { state: { section: 'members' } })}
          style={{ ...styles.navItem, ...styles.navMuted }}
        >
          My Team Members
        </button>
        <div style={{ ...styles.navItem, ...styles.navMuted }}>Reports & Analytics</div>
        <div style={{ ...styles.navItem, ...styles.navMuted }}>Settings</div>
      </aside>

      <main style={styles.main}>
        <div style={styles.headerRow}>
          <div>
            <h2 style={styles.title}>{headerTitle}</h2>
            <div style={styles.breadcrumb}>My Projects / {breadcrumbName}</div>
            <div style={styles.statusPill}>Status: Active</div>
          </div>
          <div style={styles.actionRow}>
            <button type="button" style={styles.actionBtn} onClick={() => window.scrollTo({ top: 600, behavior: 'smooth' })}>
              Create Task
            </button>
            <button type="button" style={{ ...styles.actionBtn, ...styles.secondaryBtn }} onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </button>
          </div>
        </div>

        <div style={styles.cardsRow}>
          <div style={{ ...styles.statCard, background: 'linear-gradient(135deg, #3b82f6, #1e40af)' }}>
            <div style={styles.cardTitle}>Total Tasks</div>
            <p style={styles.cardValue}>{totalTasks}</p>
          </div>
          <div style={{ ...styles.statCard, background: 'linear-gradient(135deg, #f97316, #ea580c)' }}>
            <div style={styles.cardTitle}>Tasks In Progress</div>
            <p style={styles.cardValue}>{inProgress}</p>
          </div>
          <div style={{ ...styles.statCard, background: 'linear-gradient(135deg, #16a34a, #15803d)' }}>
            <div style={styles.cardTitle}>Completed Tasks</div>
            <p style={styles.cardValue}>{done}</p>
          </div>
          <div style={{ ...styles.statCard, background: 'linear-gradient(135deg, #0f766e, #0ea5a0)' }}>
            <div style={styles.cardTitle}>Team Members</div>
            <p style={styles.cardValue}>{teamCount}</p>
          </div>
        </div>

        <div style={styles.grid}>
          <div style={styles.card}>
            <h3 style={{ margin: 0 }}>Task Overview</h3>
            <div style={styles.searchBox}>
              <input
                type="text"
                placeholder="Search tasks by title, description, priority, or status..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                style={{
                  ...styles.input,
                  flex: 1,
                  minWidth: '300px'
                }}
              />
            </div>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Task</th>
                  <th style={styles.th}>Priority</th>
                  <th style={styles.th}>Assignee</th>
                  <th style={styles.th}>Due Date</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Completion</th>
                  <th style={styles.th}>Comments</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedTasks.map((task) => (
                  <Fragment key={task._id}>
                    <tr>
                      <td style={styles.td}>{task.title}</td>
                      <td style={styles.td}><span style={styles.badge}>{task.priority}</span></td>
                      <td style={styles.td}>{task.assignedTo?.username || '-'}</td>
                      <td style={styles.td}>{task.deadline ? new Date(task.deadline).toLocaleDateString() : '-'}</td>
                      <td style={styles.td}><span style={styles.badge}>{task.status}</span></td>
                      <td style={styles.td}>
                        {task.completionSubmission?.fileUrl ? (
                          <div style={{ display: 'grid', gap: '6px' }}>
                            {task.completionSubmission?.fileType?.startsWith('image/') ? (
                              <img
                                src={task.completionSubmission.fileUrl}
                                alt="Task completion proof"
                                style={{
                                  width: '76px',
                                  height: '76px',
                                  objectFit: 'cover',
                                  borderRadius: '8px',
                                  border: '1px solid rgba(148, 163, 184, 0.35)'
                                }}
                              />
                            ) : null}
                            <a
                              href={task.completionSubmission.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              style={{ color: '#1d4ed8', fontWeight: 600, fontSize: '12px' }}
                            >
                              View file
                            </a>
                          </div>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: '12px' }}>Not submitted</span>
                        )}
                      </td>
                      <td style={styles.td}>
                        <button type="button" style={{ ...styles.actionBtn, ...styles.ghostBtn, marginRight: '6px' }} onClick={() => handleEdit(task)}>
                          Edit
                        </button>
                        <button type="button" style={{ ...styles.actionBtn, ...styles.secondaryBtn }} onClick={() => handleDelete(task._id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                    <tr>
                      <td style={styles.td} colSpan={8}>
                        <div style={styles.comments}>
                          {(task.comments || []).length === 0 && <div style={styles.commentMeta}>No comments</div>}
                          {(task.comments || []).map((c, idx) => (
                            <div key={`${task._id}-c-${idx}`} style={styles.commentItem}>
                              <div style={styles.commentMeta}>{c.authorName || 'Member'}</div>
                              <div>{c.text}</div>
                            </div>
                          ))}
                          <div style={styles.commentBox}>
                            <textarea
                              style={styles.commentInput}
                              placeholder="Reply as manager..."
                              value={commentDrafts[task._id] || ''}
                              onChange={(e) => handleCommentChange(task._id, e.target.value)}
                            />
                            <button
                              type="button"
                              style={styles.commentBtn}
                              onClick={() => handleCommentSubmit(task._id)}
                            >
                              Reply
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  </Fragment>
                ))}
                {paginatedTasks.length === 0 && (
                  <tr>
                    <td style={styles.td} colSpan={8}>
                      {filteredTasks.length === 0 ? "No tasks yet." : "No tasks found matching your search."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div style={styles.paginationContainer}>
                <button
                  type="button"
                  style={{
                    ...styles.paginationButton,
                    ...(currentPage === 1 ? { opacity: 0.5, cursor: 'not-allowed' } : {})
                  }}
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                >
                  ← Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    style={{
                      ...styles.paginationButton,
                      ...(currentPage === page ? styles.paginationButtonActive : {})
                    }}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}
                <button
                  type="button"
                  style={{
                    ...styles.paginationButton,
                    ...(currentPage === totalPages ? { opacity: 0.5, cursor: 'not-allowed' } : {})
                  }}
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next →
                </button>
                <span style={styles.paginationText}>
                  Page {currentPage} of {totalPages}
                </span>
              </div>
            )}
          </div>

          <div style={styles.card}>
            <h3 style={{ margin: 0 }}>Next Deadline</h3>
            <p style={{ margin: '8px 0 0', color: '#1f2937', fontWeight: 600 }}>{nearestDeadline}</p>
            <div style={{ marginTop: '18px' }}>
              <h4 style={{ margin: 0 }}>Create / Edit Task</h4>
              <form onSubmit={handleSubmit} style={styles.form}>
                <input
                  name="title"
                  placeholder="Task Title"
                  onChange={handleChange}
                  value={form.title}
                  style={styles.input}
                  required
                />
                <input
                  name="description"
                  placeholder="Description"
                  onChange={handleChange}
                  value={form.description}
                  style={styles.input}
                />
                <select name="priority" onChange={handleChange} value={form.priority} style={styles.select}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <select name="status" onChange={handleChange} value={form.status} style={styles.select}>
                  <option value="todo">Todo</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
                <input
                  type="date"
                  name="deadline"
                  onChange={handleChange}
                  value={form.deadline}
                  style={styles.input}
                />
                <select name="assignedTo" onChange={handleChange} value={form.assignedTo} style={styles.select} required>
                  <option value="">Assign Member</option>
                  {members.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.username}
                    </option>
                  ))}
                </select>
                <button type="submit" style={styles.actionBtn}>
                  {editingId ? 'Update Task' : 'Add Task'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    style={{ ...styles.actionBtn, ...styles.ghostBtn }}
                    onClick={() => {
                      setEditingId(null);
                      setForm({
                        title: '',
                        description: '',
                        priority: 'medium',
                        status: 'todo',
                        deadline: '',
                        assignedTo: ''
                      });
                    }}
                  >
                    Cancel
                  </button>
                )}
              </form>
              {taskActionMessage && (
                <div style={styles.feedbackSuccess}>{taskActionMessage}</div>
              )}
              {taskActionError && (
                <div style={styles.feedbackError}>{taskActionError}</div>
              )}
            </div>
          </div>
        </div>
      </main>
      
      <ConfirmationModal
        isOpen={showDeleteModal}
        title="localhost:5173 says"
        message="Do you really want to delete this task?"
        onConfirm={handleConfirmDeleteTask}
        onCancel={() => {
          setShowDeleteModal(false);
          setTaskToDelete(null);
        }}
        confirmText="OK"
        cancelText="Cancel"
      />
    </div>
  );
}
