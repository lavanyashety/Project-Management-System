import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  addTaskComment,
  fetchMyTasks,
  submitTaskCompletion,
  updateTaskStatus,
} from "./slices/taskSlice";
import { fetchProjects } from "./slices/projectSlice";
import { fetchUser } from "./slices/authSlice";
import { getNotifications, markAllAsRead, markAsRead } from "./api/notificationApi";
import { updateProfile, uploadAvatar } from "./api/userApi";

const styles = {
  page: {
    minHeight: "100vh",
    width: "100%",
    display: "flex",
    background:
      "radial-gradient(circle at top left, rgba(99,102,241,0.18), transparent 55%), linear-gradient(180deg, #eef1f7 0%, #e4e8f1 100%)",
    color: "#1f2937",
    fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
  },
  sidebar: {
    width: "260px",
    minHeight: "100vh",
    background: "linear-gradient(180deg, #2b4a9d 0%, #1e3a8a 50%, #1e40af 100%)",
    color: "#e5e7eb",
    padding: "28px 20px",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    boxShadow: "12px 0 30px rgba(15, 23, 42, 0.25)",
  },
  profile: { display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" },
  avatar: {
    width: "52px",
    height: "52px",
    borderRadius: "50%",
    background: "rgba(255,255,255,0.2)",
    border: "2px solid rgba(255,255,255,0.4)",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImg: { width: "100%", height: "100%", objectFit: "cover" },
  navItem: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "10px 12px",
    borderRadius: "10px",
    background: "rgba(255,255,255,0.08)",
    fontWeight: 600,
    border: "none",
    color: "inherit",
    cursor: "pointer",
    textAlign: "left",
  },
  navMuted: { background: "transparent", opacity: 0.85, fontWeight: 500 },
  main: { flex: 1, padding: "28px 32px 40px", boxSizing: "border-box" },
  topbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "16px",
    marginBottom: "22px",
  },
  title: { fontSize: "28px", fontWeight: 700, margin: 0, letterSpacing: "0.3px" },
  subtitle: { margin: "6px 0 0", color: "#6b7280" },
  iconRow: { display: "flex", alignItems: "center", gap: "12px", position: "relative" },
  iconBtn: {
    position: "relative",
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    border: "1px solid rgba(148, 163, 184, 0.45)",
    background: "#f8fafc",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 8px 16px rgba(15, 23, 42, 0.12)",
  },
  notificationDot: {
    position: "absolute",
    top: "6px",
    right: "6px",
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    background: "#f97316",
    border: "2px solid #f8fafc",
  },
  dropdownPanel: {
    position: "absolute",
    top: "52px",
    right: 0,
    width: "320px",
    background: "#ffffff",
    border: "1px solid rgba(148, 163, 184, 0.4)",
    borderRadius: "14px",
    boxShadow: "0 20px 40px rgba(15, 23, 42, 0.18)",
    padding: "12px",
    zIndex: 50,
  },
  dropdownTitle: { fontWeight: 700, marginBottom: "8px" },
  dropdownItem: {
    padding: "8px 10px",
    borderRadius: "10px",
    background: "rgba(248, 250, 252, 0.9)",
    border: "1px solid rgba(148, 163, 184, 0.35)",
    marginBottom: "8px",
    fontSize: "13px",
    color: "#374151",
  },
  dropdownMuted: { fontSize: "12px", color: "#94a3b8" },
  input: {
    width: "100%",
    border: "1px solid rgba(148, 163, 184, 0.4)",
    borderRadius: "10px",
    padding: "8px 10px",
    fontSize: "13px",
    boxSizing: "border-box",
    background: "#ffffff",
    color: "#1f2937",
  },
  button: {
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    border: "none",
    color: "#f8fafc",
    fontWeight: 600,
    borderRadius: "10px",
    padding: "8px 14px",
    cursor: "pointer",
    boxShadow: "0 8px 16px rgba(37, 99, 235, 0.3)",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "16px",
    marginBottom: "18px",
  },
  statCard: {
    borderRadius: "14px",
    padding: "16px 18px",
    color: "#f8fafc",
    boxShadow: "0 16px 30px rgba(15, 23, 42, 0.18)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statTitle: { fontSize: "14px", marginBottom: "6px", opacity: 0.9 },
  statValue: { fontSize: "28px", fontWeight: 700, margin: 0 },
  card: {
    background: "rgba(255,255,255,0.7)",
    border: "1px solid rgba(148, 163, 184, 0.35)",
    borderRadius: "16px",
    padding: "18px",
    boxShadow: "0 20px 40px rgba(148, 163, 184, 0.25)",
    marginBottom: "18px",
    backdropFilter: "blur(8px)",
  },
  table: { width: "100%", borderCollapse: "collapse", marginTop: "12px", color: "#1f2937" },
  th: {
    textAlign: "left",
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "1px",
    color: "#6b7280",
    borderBottom: "1px solid rgba(148, 163, 184, 0.4)",
    padding: "12px 8px",
  },
  td: { borderBottom: "1px solid rgba(148, 163, 184, 0.25)", padding: "12px 8px", verticalAlign: "top" },
  statusSelect: {
    border: "1px solid rgba(148, 163, 184, 0.45)",
    borderRadius: "10px",
    padding: "7px 10px",
    fontSize: "12px",
    fontWeight: 600,
    background: "#fff",
    color: "#1f2937",
  },
  commentList: {
    display: "grid",
    gap: "6px",
    marginBottom: "8px",
    maxHeight: "120px",
    overflowY: "auto",
  },
  commentItem: {
    background: "rgba(15, 23, 42, 0.05)",
    border: "1px solid rgba(148, 163, 184, 0.2)",
    borderRadius: "8px",
    padding: "8px 10px",
    fontSize: "12px",
  },
  paginationContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    marginTop: "16px",
    flexWrap: "wrap",
  },
  paginationButton: {
    padding: "6px 10px",
    borderRadius: "6px",
    border: "1px solid rgba(148, 163, 184, 0.4)",
    background: "#f8fafc",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "12px",
    transition: "all 0.2s",
  },
  paginationButtonActive: {
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    color: "#f8fafc",
    border: "1px solid #2563eb",
  },
  paginationText: {
    fontSize: "13px",
    color: "#6b7280",
    fontWeight: 500,
  },
  searchBox: {
    marginBottom: "16px",
    display: "flex",
    gap: "10px",
  },
};

function getPriorityStyle(priority) {
  if (priority === "high") {
    return { background: "#fee2e2", color: "#991b1b" };
  }
  if (priority === "medium") {
    return { background: "#fef3c7", color: "#92400e" };
  }
  return { background: "#dbeafe", color: "#1e40af" };
}

function statusLabel(status) {
  if (status === "in-progress") return "In Progress";
  if (status === "done") return "Done";
  return "To Do";
}

function getDeadlineState(deadline, status) {
  if (!deadline || status === "done") return "normal";
  const now = new Date();
  const dueDate = new Date(deadline);
  if (Number.isNaN(dueDate.getTime())) return "normal";
  const diffMs = dueDate.getTime() - now.getTime();
  if (diffMs < 0) return "overdue";
  const twoDaysMs = 2 * 24 * 60 * 60 * 1000;
  if (diffMs <= twoDaysMs) return "due-soon";
  return "normal";
}

function getDeadlineBadgeStyle(deadlineState) {
  if (deadlineState === "overdue") {
    return { background: "#fee2e2", color: "#991b1b", border: "1px solid #fecaca" };
  }
  if (deadlineState === "due-soon") {
    return { background: "#ffedd5", color: "#9a3412", border: "1px solid #fed7aa" };
  }
  return { background: "#e2e8f0", color: "#334155", border: "1px solid #cbd5e1" };
}

export default function MemberDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { myTasks } = useSelector((state) => state.tasks);
  const { user } = useSelector((state) => state.auth);
  const projects = useSelector((state) => state.projects?.data) || [];

  const [activeSection, setActiveSection] = useState("dashboard");
  const [commentDrafts, setCommentDrafts] = useState({});
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [realNotifications, setRealNotifications] = useState([]);
  const [notificationError, setNotificationError] = useState("");
  const [profileForm, setProfileForm] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [profileStatus, setProfileStatus] = useState("");
  const [profileError, setProfileError] = useState("");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [completionFiles, setCompletionFiles] = useState({});
  const [completionStatus, setCompletionStatus] = useState({});
  const [completionError, setCompletionError] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    dispatch(fetchMyTasks());
    dispatch(fetchProjects());
  }, [dispatch]);

  useEffect(() => {
    setProfileForm({
      username: user?.username || "",
      email: user?.email || "",
      password: "",
    });
  }, [user]);

  useEffect(() => {
    if (!showNotifications) return;
    let mounted = true;
    getNotifications()
      .then((res) => {
        if (!mounted) return;
        setRealNotifications(res.data || []);
        setNotificationError("");
        markAllAsRead().catch(() => {});
      })
      .catch(() => {
        if (!mounted) return;
        setNotificationError("Unable to load notifications.");
      });
    return () => {
      mounted = false;
    };
  }, [showNotifications]);

  const tasksAssigned = Array.isArray(myTasks) ? myTasks : [];
  const todoTasks = tasksAssigned.filter((t) => t.status === "todo").length;
  const inProgressTasks = tasksAssigned.filter((t) => t.status === "in-progress").length;
  const completedTasks = tasksAssigned.filter((t) => t.status === "done").length;
  const progressPercent = tasksAssigned.length
    ? Math.round((completedTasks / tasksAssigned.length) * 100)
    : 0;
  const overdueTasks = tasksAssigned.filter(
    (t) => getDeadlineState(t.deadline, t.status) === "overdue"
  ).length;
  const dueSoonTasks = tasksAssigned.filter(
    (t) => getDeadlineState(t.deadline, t.status) === "due-soon"
  ).length;
  const hasNotifications = realNotifications.length > 0;

  const projectNameById = useMemo(() => {
    const map = {};
    projects.forEach((p) => {
      if (p?._id) map[p._id] = p.name;
    });
    return map;
  }, [projects]);

  // Filter tasks by search term
  const filteredTasks = tasksAssigned.filter((task) =>
    task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.priority?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (projectNameById[task.projectId?._id || task.projectId] || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  // Paginate tasks
  const totalPages = Math.ceil(filteredTasks.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedTasks = filteredTasks.slice(startIndex, endIndex);

  const handleStatusChange = (taskId, nextStatus) => {
    dispatch(updateTaskStatus({ id: taskId, status: nextStatus }));
  };

  const handleCommentChange = (taskId, text) => {
    setCommentDrafts((prev) => ({ ...prev, [taskId]: text }));
  };

  const handleCommentSubmit = (taskId) => {
    const text = (commentDrafts[taskId] || "").trim();
    if (!text) return;
    dispatch(addTaskComment({ id: taskId, text }));
    setCommentDrafts((prev) => ({ ...prev, [taskId]: "" }));
  };

  const handleCompletionFileChange = (taskId, file) => {
    setCompletionFiles((prev) => ({ ...prev, [taskId]: file || null }));
    setCompletionStatus((prev) => ({ ...prev, [taskId]: "" }));
    setCompletionError((prev) => ({ ...prev, [taskId]: "" }));
  };

  const handleSubmitCompletion = async (taskId) => {
    const file = completionFiles[taskId];
    if (!file) {
      setCompletionError((prev) => ({
        ...prev,
        [taskId]: "Please choose a file/image before submitting."
      }));
      return;
    }
    setCompletionError((prev) => ({ ...prev, [taskId]: "" }));
    setCompletionStatus((prev) => ({ ...prev, [taskId]: "Uploading..." }));
    try {
      await dispatch(submitTaskCompletion({ id: taskId, file })).unwrap();
      setCompletionStatus((prev) => ({
        ...prev,
        [taskId]: "Task marked done and file uploaded."
      }));
      setCompletionFiles((prev) => ({ ...prev, [taskId]: null }));
    } catch (err) {
      setCompletionStatus((prev) => ({ ...prev, [taskId]: "" }));
      setCompletionError((prev) => ({
        ...prev,
        [taskId]:
          err?.response?.data?.error || err?.message || "Failed to upload completion file."
      }));
    }
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileStatus("");
    setProfileError("");
    try {
      await updateProfile(profileForm);
      setProfileStatus("Profile updated.");
      setProfileForm((prev) => ({ ...prev, password: "" }));
      dispatch(fetchUser());
    } catch (err) {
      setProfileError(err.response?.data?.error || "Profile update failed.");
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    setAvatarError("");
    try {
      await uploadAvatar(file);
      dispatch(fetchUser());
    } catch (err) {
      setAvatarError(err.response?.data?.error || "Avatar upload failed.");
    } finally {
      setAvatarUploading(false);
      e.target.value = "";
    }
  };

  const handleNotificationClick = async (notification) => {
    try {
      // Mark notification as read
      if (!notification.isRead) {
        await markAsRead(notification._id);
      }
      
      setShowNotifications(false);
      
      // Navigate based on refType
      if (notification.refType === 'task' && notification.refId) {
        // Find the project ID for this task
        const task = myTasks.find(t => t._id === notification.refId);
        if (task?.projectId) {
          navigate(`/projects/${task.projectId}`, { state: { taskId: notification.refId } });
        }
      } else if (notification.refType === 'project' && notification.refId) {
        navigate(`/projects/${notification.refId}`);
      }
    } catch (err) {
      console.error('Error handling notification click:', err);
    }
  };

  return (
    <div style={styles.page}>
      <aside style={styles.sidebar}>
        <div style={styles.profile}>
          <div style={styles.avatar}>
            {user?.avatarUrl || user?.avatar ? (
              <img
                src={user.avatarUrl || user.avatar}
                alt="Profile"
                style={styles.avatarImg}
              />
            ) : (
              <span style={{ fontSize: "24px" }}>👤</span>
            )}
          </div>
          <div>
            <div style={{ fontWeight: 700 }}>{user?.username || "Member"}</div>
            <div style={{ fontSize: "12px", opacity: 0.85 }}>
              {user?.email || "member@company.com"}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveSection("dashboard")}
          style={{
            ...styles.navItem,
            ...(activeSection !== "dashboard" ? styles.navMuted : {}),
          }}
        >
          Dashboard
        </button>
        <button
          type="button"
          onClick={() => setActiveSection("tasks")}
          style={{
            ...styles.navItem,
            ...(activeSection !== "tasks" ? styles.navMuted : {}),
          }}
        >
          My Tasks
        </button>
        <button
          type="button"
          onClick={() => setActiveSection("settings")}
          style={{
            ...styles.navItem,
            ...(activeSection !== "settings" ? styles.navMuted : {}),
          }}
        >
          Settings
        </button>
      </aside>

      <main style={styles.main}>
        <div style={styles.topbar}>
          <div>
            <h2 style={styles.title}>Member Dashboard</h2>
            <p style={styles.subtitle}>
              Welcome{user?.username ? `, ${user.username}` : ""}. Track your tasks and updates.
            </p>
          </div>

          <div style={styles.iconRow}>
            <button
              type="button"
              style={styles.iconBtn}
              title="Notifications"
              onClick={() => {
                setShowNotifications((prev) => !prev);
                setShowProfile(false);
              }}
            >
              🔔
              {hasNotifications && <span style={styles.notificationDot} />}
            </button>
            <button
              type="button"
              style={styles.iconBtn}
              title="Update Profile"
              onClick={() => {
                setShowProfile((prev) => !prev);
                setShowNotifications(false);
              }}
            >
              👤
            </button>

            {showNotifications && (
              <div style={styles.dropdownPanel}>
                <div style={styles.dropdownTitle}>Notifications</div>
                {notificationError && <div style={styles.dropdownMuted}>{notificationError}</div>}
                {realNotifications.length === 0 ? (
                  <div style={styles.dropdownMuted}>No notifications right now.</div>
                ) : (
                  realNotifications.slice(0, 8).map((notification) => (
                    <button
                      key={notification._id}
                      type="button"
                      onClick={() => handleNotificationClick(notification)}
                      style={{
                        ...styles.dropdownItem,
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        background: notification.isRead
                          ? "rgba(248, 250, 252, 0.9)"
                          : "rgba(37, 99, 235, 0.12)",
                        border: notification.isRead
                          ? "1px solid rgba(148, 163, 184, 0.35)"
                          : "1px solid rgba(37, 99, 235, 0.35)",
                        textAlign: "left",
                        padding: styles.dropdownItem.padding
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = notification.isRead
                          ? "rgba(248, 250, 252, 0.95)"
                          : "rgba(37, 99, 235, 0.18)";
                        e.currentTarget.style.transform = "translateX(4px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = notification.isRead
                          ? "rgba(248, 250, 252, 0.9)"
                          : "rgba(37, 99, 235, 0.12)";
                        e.currentTarget.style.transform = "translateX(0)";
                      }}
                    >
                      <div style={{ fontWeight: 600, marginBottom: "4px" }}>
                        {notification.message}
                      </div>
                      <div style={styles.dropdownMuted}>
                        {new Date(notification.createdAt).toLocaleString()}
                      </div>
                      {!notification.isRead && (
                        <div style={{
                          fontSize: "11px",
                          color: "#1d4ed8",
                          marginTop: "4px",
                          fontWeight: 500
                        }}>
                          Click to view
                        </div>
                      )}
                    </button>
                  ))
                )}
              </div>
            )}

            {showProfile && (
              <div style={styles.dropdownPanel}>
                <div style={styles.dropdownTitle}>Profile</div>
                <form onSubmit={handleProfileSubmit} style={{ display: "grid", gap: "10px" }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    style={{ fontSize: "12px" }}
                  />
                  {avatarUploading && <div style={styles.dropdownMuted}>Uploading...</div>}
                  {avatarError && (
                    <div style={{ ...styles.dropdownMuted, color: "#ef4444" }}>{avatarError}</div>
                  )}
                  <input
                    type="text"
                    name="username"
                    placeholder="Username"
                    value={profileForm.username}
                    onChange={handleProfileChange}
                    style={styles.input}
                    required
                  />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={profileForm.email}
                    onChange={handleProfileChange}
                    style={styles.input}
                    required
                  />
                  <input
                    type="password"
                    name="password"
                    placeholder="New password (optional)"
                    value={profileForm.password}
                    onChange={handleProfileChange}
                    style={styles.input}
                  />
                  <button type="submit" style={styles.button}>
                    Update Profile
                  </button>
                  {profileStatus && (
                    <div style={{ ...styles.dropdownMuted, color: "#10b981" }}>{profileStatus}</div>
                  )}
                  {profileError && (
                    <div style={{ ...styles.dropdownMuted, color: "#ef4444" }}>{profileError}</div>
                  )}
                </form>
              </div>
            )}
          </div>
        </div>

        {activeSection === "dashboard" && (
          <>
            <div style={styles.statsGrid}>
              <div style={{ ...styles.statCard, background: "linear-gradient(135deg, #f97316, #ea580c)" }}>
                <div>
                  <div style={styles.statTitle}>To Do</div>
                  <p style={styles.statValue}>{todoTasks}</p>
                </div>
              </div>
              <div style={{ ...styles.statCard, background: "linear-gradient(135deg, #2563eb, #1d4ed8)" }}>
                <div>
                  <div style={styles.statTitle}>In Progress</div>
                  <p style={styles.statValue}>{inProgressTasks}</p>
                </div>
              </div>
              <div style={{ ...styles.statCard, background: "linear-gradient(135deg, #10b981, #059669)" }}>
                <div>
                  <div style={styles.statTitle}>Completed</div>
                  <p style={styles.statValue}>{completedTasks}</p>
                </div>
              </div>
              <div style={{ ...styles.statCard, background: "linear-gradient(135deg, #6366f1, #4f46e5)" }}>
                <div>
                  <div style={styles.statTitle}>Completion</div>
                  <p style={styles.statValue}>{progressPercent}%</p>
                </div>
              </div>
              <div style={{ ...styles.statCard, background: "linear-gradient(135deg, #f59e0b, #d97706)" }}>
                <div>
                  <div style={styles.statTitle}>Due Soon</div>
                  <p style={styles.statValue}>{dueSoonTasks}</p>
                </div>
              </div>
              <div style={{ ...styles.statCard, background: "linear-gradient(135deg, #ef4444, #b91c1c)" }}>
                <div>
                  <div style={styles.statTitle}>Overdue</div>
                  <p style={styles.statValue}>{overdueTasks}</p>
                </div>
              </div>
            </div>

            <div style={styles.card}>
              <h3 style={{ marginTop: 0 }}>My Task Summary</h3>
              <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: "14px" }}>
                Total assigned tasks: {tasksAssigned.length}
              </p>
              <p style={{ margin: "8px 0 0", color: "#b45309", fontSize: "14px", fontWeight: 600 }}>
                {dueSoonTasks} due soon, {overdueTasks} overdue
              </p>
            </div>
          </>
        )}

        {activeSection === "tasks" && (
          <div style={styles.card}>
            <h3 style={{ marginTop: 0 }}>All Tasks ({filteredTasks.length})</h3>
            <div style={styles.searchBox}>
              <input
                type="text"
                placeholder="Search tasks by title, description, priority, status, or project..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                style={{
                  ...styles.input,
                  flex: 1,
                  minWidth: "300px",
                }}
              />
            </div>
            {paginatedTasks.length === 0 && filteredTasks.length === 0 ? (
              <div style={{ color: "#94a3b8", marginTop: "8px" }}>
                No tasks assigned to you yet.
              </div>
            ) : paginatedTasks.length === 0 ? (
              <div style={{ color: "#94a3b8", marginTop: "8px" }}>
                No tasks found matching your search.
              </div>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Task</th>
                    <th style={styles.th}>Project</th>
                    <th style={styles.th}>Priority</th>
                    <th style={styles.th}>Deadline</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Completion File</th>
                    <th style={styles.th}>Comments</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedTasks.map((task) => (
                    <tr key={task._id}>
                      <td style={styles.td}>
                        <div style={{ fontWeight: 600 }}>{task.title || "Untitled task"}</div>
                        {task.description && (
                          <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px" }}>
                            {task.description}
                          </div>
                        )}
                      </td>
                      <td style={styles.td}>
                        {task.projectId?.name ||
                          projectNameById[task.projectId?._id || task.projectId] ||
                          "--"}
                      </td>
                      <td style={styles.td}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "4px 10px",
                            borderRadius: "999px",
                            fontSize: "11px",
                            fontWeight: 700,
                            ...getPriorityStyle(task.priority),
                          }}
                        >
                          {(task.priority || "normal").toUpperCase()}
                        </span>
                      </td>
                      <td style={styles.td}>
                        {task.deadline ? new Date(task.deadline).toLocaleDateString() : "No deadline"}
                        {task.deadline && (
                          <div style={{ marginTop: "6px" }}>
                            {(() => {
                              const deadlineState = getDeadlineState(task.deadline, task.status);
                              const label =
                                deadlineState === "overdue"
                                  ? "Overdue"
                                  : deadlineState === "due-soon"
                                    ? "Due Soon"
                                    : "On Track";
                              return (
                                <span
                                  style={{
                                    display: "inline-block",
                                    padding: "3px 8px",
                                    borderRadius: "999px",
                                    fontSize: "11px",
                                    fontWeight: 700,
                                    ...getDeadlineBadgeStyle(deadlineState),
                                  }}
                                >
                                  {label}
                                </span>
                              );
                            })()}
                          </div>
                        )}
                      </td>
                      <td style={styles.td}>
                        <select
                          value={task.status}
                          onChange={(e) => handleStatusChange(task._id, e.target.value)}
                          style={styles.statusSelect}
                          aria-label={`Update status for ${task.title || "task"}`}
                        >
                          <option value="todo">{statusLabel("todo")}</option>
                          <option value="in-progress">{statusLabel("in-progress")}</option>
                          <option value="done">{statusLabel("done")}</option>
                        </select>
                      </td>
                      <td style={styles.td}>
                        {task.completionSubmission?.fileUrl ? (
                          <div style={{ marginBottom: "8px" }}>
                            <a
                              href={task.completionSubmission.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              style={{ color: "#1d4ed8", fontWeight: 600, fontSize: "12px" }}
                            >
                              View uploaded file
                            </a>
                          </div>
                        ) : null}
                        <div style={{ display: "grid", gap: "8px" }}>
                          <input
                            type="file"
                            onChange={(e) =>
                              handleCompletionFileChange(task._id, e.target.files?.[0] || null)
                            }
                            style={{ fontSize: "12px" }}
                          />
                          <button
                            type="button"
                            onClick={() => handleSubmitCompletion(task._id)}
                            style={{ ...styles.button, padding: "7px 12px", fontSize: "12px" }}
                          >
                            Complete & Upload
                          </button>
                          {completionStatus[task._id] && (
                            <div style={{ fontSize: "12px", color: "#047857", fontWeight: 600 }}>
                              {completionStatus[task._id]}
                            </div>
                          )}
                          {completionError[task._id] && (
                            <div style={{ fontSize: "12px", color: "#b91c1c", fontWeight: 600 }}>
                              {completionError[task._id]}
                            </div>
                          )}
                        </div>
                      </td>
                      <td style={styles.td}>
                        <div style={styles.commentList}>
                          {(task.comments || []).length === 0 && (
                            <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                              No comments yet.
                            </div>
                          )}
                          {(task.comments || []).map((comment, index) => (
                            <div key={`${task._id}-comment-${index}`} style={styles.commentItem}>
                              <div style={{ color: "#6b7280", marginBottom: "4px" }}>
                                <strong>{comment.userId?.username || comment.authorName || "User"}</strong>
                                {comment.createdAt
                                  ? ` - ${new Date(comment.createdAt).toLocaleString()}`
                                  : ""}
                              </div>
                              <div>{comment.text}</div>
                            </div>
                          ))}
                        </div>
                        <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                          <input
                            type="text"
                            placeholder="Add a comment..."
                            value={commentDrafts[task._id] || ""}
                            onChange={(e) => handleCommentChange(task._id, e.target.value)}
                            style={{ ...styles.input, fontSize: "12px", padding: "7px 9px" }}
                          />
                          <button
                            type="button"
                            onClick={() => handleCommentSubmit(task._id)}
                            style={{ ...styles.button, padding: "7px 12px", fontSize: "12px" }}
                          >
                            Add
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {totalPages > 1 && (
              <div style={styles.paginationContainer}>
                <button
                  type="button"
                  style={{
                    ...styles.paginationButton,
                    ...(currentPage === 1 ? { opacity: 0.5, cursor: "not-allowed" } : {}),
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
                      ...(currentPage === page ? styles.paginationButtonActive : {}),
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
                    ...(currentPage === totalPages ? { opacity: 0.5, cursor: "not-allowed" } : {}),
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
        )}

        {activeSection === "settings" && (
          <div>
            {/* Account Information Card */}
            <div style={styles.card}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
                <span style={{ fontSize: "28px" }}>👤</span>
                <h3 style={{ margin: 0, fontSize: "24px", fontWeight: 700, color: "#1f2937" }}>Account Information</h3>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "18px", marginBottom: "24px" }}>
                {/* Username Card */}
                <div style={{ 
                  background: "linear-gradient(135deg, rgba(37, 99, 235, 0.08), rgba(59, 130, 246, 0.08))",
                  border: "1px solid rgba(37, 99, 235, 0.3)",
                  borderRadius: "14px",
                  padding: "20px",
                  boxShadow: "0 4px 12px rgba(37, 99, 235, 0.1)"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                    <span style={{ fontSize: "20px" }}>🔤</span>
                    <label style={{ fontSize: "12px", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", margin: 0 }}>Username</label>
                  </div>
                  <div style={{ fontSize: "20px", fontWeight: 700, color: "#1d4ed8" }}>{user?.username || "Member"}</div>
                  <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "8px" }}>Your unique account identifier</div>
                </div>

                {/* Email Card */}
                <div style={{ 
                  background: "linear-gradient(135deg, rgba(16, 185, 129, 0.08), rgba(34, 197, 94, 0.08))",
                  border: "1px solid rgba(16, 185, 129, 0.3)",
                  borderRadius: "14px",
                  padding: "20px",
                  boxShadow: "0 4px 12px rgba(16, 185, 129, 0.1)"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                    <span style={{ fontSize: "20px" }}>📧</span>
                    <label style={{ fontSize: "12px", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", margin: 0 }}>Email Address</label>
                  </div>
                  <div style={{ fontSize: "20px", fontWeight: 700, color: "#059669" }}>{user?.email || "member@company.com"}</div>
                  <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "8px" }}>Your registered email account</div>
                </div>

                {/* Role Card */}
                <div style={{ 
                  background: "linear-gradient(135deg, rgba(168, 85, 247, 0.08), rgba(192, 132, 250, 0.08))",
                  border: "1px solid rgba(168, 85, 247, 0.3)",
                  borderRadius: "14px",
                  padding: "20px",
                  boxShadow: "0 4px 12px rgba(168, 85, 247, 0.1)"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                    <span style={{ fontSize: "20px" }}>🎯</span>
                    <label style={{ fontSize: "12px", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", margin: 0 }}>Account Role</label>
                  </div>
                  <div style={{ fontSize: "20px", fontWeight: 700, color: "#a855f7", textTransform: "capitalize" }}>{user?.role || "member"}</div>
                  <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "8px" }}>Your role in the system</div>
                </div>
              </div>

              {/* Action Button */}
              <div style={{ background: "rgba(248, 250, 252, 0.7)", padding: "16px", borderRadius: "12px", border: "1px dashed rgba(148, 163, 184, 0.4)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontWeight: 600, color: "#1f2937", marginBottom: "4px" }}>Update Your Profile</div>
                  <div style={{ fontSize: "13px", color: "#64748b" }}>Edit your details, avatar, and password</div>
                </div>
                <button 
                  type="button" 
                  onClick={() => {
                    setShowProfile(true);
                    setShowNotifications(false);
                  }}
                  style={{ ...styles.button, padding: "10px 20px", fontSize: "14px", whiteSpace: "nowrap" }}>
                  🔗 Edit Profile
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
