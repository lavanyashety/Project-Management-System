import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProjects } from "./slices/projectSlice";
import ProjectSection from "./ProjectSection";
import { fetchStats } from "./slices/dashboardSlice";
import TaskChart from "./TaskChart";
import { getTaskAnalytics, getTaskNotifications } from "./api/taskApi";
import { getNotifications, getUnreadCount, markAllAsRead, markAsRead } from "./api/notificationApi";
import { updateProfile, uploadAvatar } from "./api/userApi";
import { fetchUser } from "./slices/authSlice";
import {
  fetchMyOrganization,
  createMember,
  removeMemberThunk,
  editMemberThunk
} from "./slices/organizationSlice";

export default function ManagerDashboard() {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const { organization, loading } = useSelector((state) => state.organization);
  const { user } = useSelector((state) => state.auth);
  const teamMembers = organization?.members?.filter((m) => m.role !== "manager") || [];
  const [activeSection, setActiveSection] = useState(
    location.state?.section || "dashboard"
  );

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: ""
  });
  const [taskAnalytics, setTaskAnalytics] = useState([]);
  const [analyticsError, setAnalyticsError] = useState("");
  const [activityNotifications, setActivityNotifications] = useState([]);
  const [activityError, setActivityError] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    username: "",
    email: "",
    password: ""
  });
  const [profileStatus, setProfileStatus] = useState("");
  const [profileError, setProfileError] = useState("");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const projects = useSelector((state) => state.projects?.data) || [];
  const [selectedRiskKey, setSelectedRiskKey] = useState("overdue");
  
  // Pagination and Search states
  const [membersSearchTerm, setMembersSearchTerm] = useState("");
  const [membersCurrentPage, setMembersCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const styles = {
    page: {
      minHeight: "100vh",
      width: "100%",
      display: "flex",
      background:
        "radial-gradient(circle at top left, rgba(99,102,241,0.18), transparent 55%), linear-gradient(180deg, #eef1f7 0%, #e4e8f1 100%)",
      color: "#1f2937",
      fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif'
    },
    sidebar: {
      width: "260px",
      minHeight: "100vh",
      background:
        "linear-gradient(180deg, #2b4a9d 0%, #1e3a8a 50%, #1e40af 100%)",
      color: "#e5e7eb",
      padding: "28px 20px",
      boxSizing: "border-box",
      display: "flex",
      flexDirection: "column",
      gap: "22px",
      boxShadow: "12px 0 30px rgba(15, 23, 42, 0.25)"
    },
    profile: {
      display: "flex",
      alignItems: "center",
      gap: "12px"
    },
    avatar: {
      width: "52px",
      height: "52px",
      borderRadius: "50%",
      background: "rgba(255,255,255,0.2)",
      border: "2px solid rgba(255,255,255,0.4)"
    },
    avatarImg: {
      width: "100%",
      height: "100%",
      borderRadius: "50%",
      objectFit: "cover"
    },
    profileText: {
      display: "flex",
      flexDirection: "column",
      gap: "4px"
    },
    navItem: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      padding: "10px 12px",
      borderRadius: "10px",
      background: "rgba(255,255,255,0.08)",
      fontWeight: 600
    },
    navMuted: {
      background: "transparent",
      fontWeight: 500,
      opacity: 0.85
    },
    main: {
      flex: 1,
      padding: "28px 32px 40px",
      boxSizing: "border-box"
    },
    topbar: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: "16px",
      marginBottom: "22px"
    },
    header: {
      display: "flex",
      flexDirection: "column",
      gap: "6px"
    },
    title: {
      fontSize: "28px",
      fontWeight: 700,
      margin: 0,
      letterSpacing: "0.3px"
    },
    subtitle: {
      margin: 0,
      color: "#6b7280"
    },
    iconRow: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      position: "relative"
    },
    iconBubble: {
      width: "38px",
      height: "38px",
      borderRadius: "12px",
      background: "rgba(148, 163, 184, 0.25)",
      border: "1px solid rgba(148, 163, 184, 0.4)"
    },
    profileBtn: {
      width: "40px",
      height: "40px",
      borderRadius: "12px",
      border: "1px solid rgba(148, 163, 184, 0.45)",
      background: "#f8fafc",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      boxShadow: "0 8px 16px rgba(15, 23, 42, 0.12)"
    },
    notificationBtn: {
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
      boxShadow: "0 8px 16px rgba(15, 23, 42, 0.12)"
    },
    notificationDot: {
      position: "absolute",
      top: "6px",
      right: "6px",
      width: "10px",
      height: "10px",
      borderRadius: "50%",
      background: "#f97316",
      border: "2px solid #f8fafc"
    },
    dropdownPanel: {
      position: "absolute",
      top: "52px",
      right: 0,
      width: "300px",
      background: "#ffffff",
      border: "1px solid rgba(148, 163, 184, 0.4)",
      borderRadius: "14px",
      boxShadow: "0 20px 40px rgba(15, 23, 42, 0.18)",
      padding: "12px",
      zIndex: 50
    },
    dropdownTitle: {
      fontWeight: 700,
      marginBottom: "8px"
    },
    dropdownItem: {
      padding: "8px 10px",
      borderRadius: "10px",
      background: "rgba(248, 250, 252, 0.9)",
      border: "1px solid rgba(148, 163, 184, 0.35)",
      marginBottom: "8px",
      fontSize: "13px",
      color: "#374151"
    },
    dropdownMuted: {
      fontSize: "12px",
      color: "#94a3b8"
    },
    settingsWrap: {
      display: "grid",
      gap: "20px",
      maxWidth: "960px"
    },
    settingsHero: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "20px",
      flexWrap: "wrap",
      padding: "28px 32px",
      borderRadius: "20px",
      background:
        "linear-gradient(135deg, #1e3a8a 0%, #2563eb 45%, #38bdf8 100%)",
      color: "#f8fafc",
      boxShadow: "0 24px 48px rgba(30, 58, 138, 0.35)",
      position: "relative",
      overflow: "hidden"
    },
    settingsHeroGlow: {
      position: "absolute",
      top: "-40px",
      right: "-20px",
      width: "200px",
      height: "200px",
      borderRadius: "50%",
      background: "rgba(255,255,255,0.12)",
      pointerEvents: "none"
    },
    settingsHeroLeft: {
      display: "flex",
      alignItems: "center",
      gap: "20px",
      position: "relative",
      zIndex: 1
    },
    settingsHeroAvatar: {
      width: "88px",
      height: "88px",
      borderRadius: "22px",
      border: "3px solid rgba(255,255,255,0.45)",
      background: "rgba(255,255,255,0.15)",
      overflow: "hidden",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "36px",
      flexShrink: 0,
      boxShadow: "0 12px 28px rgba(15, 23, 42, 0.25)"
    },
    settingsHeroName: {
      margin: 0,
      fontSize: "26px",
      fontWeight: 700,
      letterSpacing: "0.2px"
    },
    settingsHeroEmail: {
      margin: "6px 0 12px",
      fontSize: "14px",
      opacity: 0.9
    },
    settingsRoleBadge: {
      display: "inline-block",
      padding: "5px 12px",
      borderRadius: "999px",
      fontSize: "12px",
      fontWeight: 600,
      background: "rgba(255,255,255,0.2)",
      border: "1px solid rgba(255,255,255,0.35)"
    },
    settingsEditBtn: {
      position: "relative",
      zIndex: 1,
      border: "1px solid rgba(255,255,255,0.5)",
      background: "rgba(255,255,255,0.95)",
      color: "#1e40af",
      fontWeight: 700,
      borderRadius: "12px",
      padding: "12px 20px",
      cursor: "pointer",
      fontSize: "14px",
      boxShadow: "0 10px 24px rgba(15, 23, 42, 0.2)"
    },
    settingsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
      gap: "18px"
    },
    settingsPanel: {
      background: "rgba(255,255,255,0.85)",
      border: "1px solid rgba(148, 163, 184, 0.35)",
      borderRadius: "18px",
      padding: "22px 24px",
      boxShadow: "0 16px 36px rgba(148, 163, 184, 0.22)",
      backdropFilter: "blur(10px)"
    },
    settingsPanelHeader: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      marginBottom: "20px",
      paddingBottom: "16px",
      borderBottom: "1px solid rgba(148, 163, 184, 0.25)"
    },
    settingsPanelIcon: (bg, color) => ({
      width: "44px",
      height: "44px",
      borderRadius: "12px",
      background: bg,
      color,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "20px",
      flexShrink: 0
    }),
    settingsPanelTitle: {
      margin: 0,
      fontSize: "17px",
      fontWeight: 700,
      color: "#1f2937"
    },
    settingsPanelSub: {
      margin: "4px 0 0",
      fontSize: "13px",
      color: "#64748b"
    },
    settingsInfoRow: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "12px",
      padding: "12px 14px",
      borderRadius: "12px",
      background: "#f8fafc",
      border: "1px solid rgba(148, 163, 184, 0.2)",
      marginBottom: "10px"
    },
    settingsInfoLabel: {
      fontSize: "12px",
      fontWeight: 600,
      textTransform: "uppercase",
      letterSpacing: "0.6px",
      color: "#94a3b8"
    },
    settingsInfoValue: {
      fontSize: "15px",
      fontWeight: 600,
      color: "#1f2937",
      textAlign: "right",
      wordBreak: "break-word"
    },
    settingsStatRow: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "12px",
      marginTop: "4px"
    },
    settingsStatBox: (accent) => ({
      padding: "16px",
      borderRadius: "14px",
      background: `linear-gradient(135deg, ${accent[0]}, ${accent[1]})`,
      color: "#fff",
      textAlign: "center",
      boxShadow: "0 10px 20px rgba(15, 23, 42, 0.12)"
    }),
    settingsStatLabel: {
      fontSize: "12px",
      opacity: 0.9,
      marginBottom: "6px"
    },
    settingsStatValue: {
      fontSize: "28px",
      fontWeight: 700,
      margin: 0
    },
    settingsHint: {
      padding: "16px 20px",
      borderRadius: "14px",
      background: "rgba(255,255,255,0.65)",
      border: "1px dashed rgba(37, 99, 235, 0.35)",
      fontSize: "14px",
      color: "#475569",
      lineHeight: 1.55
    },
    profileForm: {
      display: "grid",
      gap: "10px"
    },
    profileInput: {
      border: "1px solid rgba(148, 163, 184, 0.4)",
      borderRadius: "10px",
      padding: "8px 10px",
      fontSize: "13px"
    },
    fileInput: {
      border: "1px dashed rgba(148, 163, 184, 0.6)",
      borderRadius: "10px",
      padding: "8px 10px",
      fontSize: "12px",
      background: "#f8fafc"
    },
    profileButton: {
      border: "none",
      borderRadius: "10px",
      padding: "8px 12px",
      background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
      color: "#f8fafc",
      fontWeight: 600,
      cursor: "pointer"
    },
    profileStatus: {
      fontSize: "12px",
      color: "#10b981"
    },
    profileError: {
      fontSize: "12px",
      color: "#ef4444"
    },
    avatarPreview: {
      width: "56px",
      height: "56px",
      borderRadius: "14px",
      border: "1px solid rgba(148, 163, 184, 0.35)",
      overflow: "hidden",
      background: "#eef2ff"
    },
    avatarPreviewImg: {
      width: "100%",
      height: "100%",
      objectFit: "cover"
    },
    statsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
      gap: "16px",
      marginBottom: "18px"
    },
    statCard: {
      borderRadius: "14px",
      padding: "16px 18px",
      color: "#f8fafc",
      boxShadow: "0 16px 30px rgba(15, 23, 42, 0.18)",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center"
    },
    statTitle: {
      fontSize: "14px",
      marginBottom: "6px",
      opacity: 0.9
    },
    statValue: {
      fontSize: "28px",
      fontWeight: 700,
      margin: 0
    },
    card: {
      background: "rgba(255,255,255,0.7)",
      border: "1px solid rgba(148, 163, 184, 0.35)",
      borderRadius: "16px",
      padding: "18px",
      boxShadow: "0 20px 40px rgba(148, 163, 184, 0.25)",
      marginBottom: "18px",
      backdropFilter: "blur(8px)"
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "minmax(0, 1.2fr) minmax(0, 0.8fr)",
      gap: "18px"
    },
    tableHeader: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "12px",
      marginBottom: "12px"
    },
    searchRow: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      flexWrap: "wrap"
    },
    search: {
      border: "1px solid rgba(148, 163, 184, 0.5)",
      borderRadius: "10px",
      padding: "8px 12px",
      minWidth: "210px",
      background: "#f8fafc"
    },
    formRow: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
      gap: "12px",
      marginTop: "12px"
    },
    input: {
      background: "#ffffff",
      border: "1px solid rgba(148, 163, 184, 0.4)",
      borderRadius: "10px",
      padding: "10px 12px",
      color: "#1f2937",
      outline: "none"
    },
    button: {
      background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
      border: "none",
      color: "#f8fafc",
      fontWeight: 600,
      borderRadius: "10px",
      padding: "8px 14px",
      cursor: "pointer",
      boxShadow: "0 8px 16px rgba(37, 99, 235, 0.3)"
    },
    secondaryBtn: {
      background: "linear-gradient(135deg, #94a3b8, #64748b)",
      color: "#0f172a"
    },
    dangerBtn: {
      background: "linear-gradient(135deg, #f97316, #ef4444)"
    },
    pill: {
      padding: "4px 10px",
      borderRadius: "999px",
      fontSize: "12px",
      fontWeight: 600,
      background: "#e2e8f0",
      color: "#1f2937"
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      marginTop: "12px",
      color: "#1f2937"
    },
    th: {
      textAlign: "left",
      fontSize: "12px",
      textTransform: "uppercase",
      letterSpacing: "1px",
      color: "#6b7280",
      borderBottom: "1px solid rgba(148, 163, 184, 0.4)",
      padding: "12px 8px"
    },
    td: {
      borderBottom: "1px solid rgba(148, 163, 184, 0.25)",
      padding: "12px 8px"
    },
    progressTrack: {
      width: "100%",
      height: "10px",
      borderRadius: "999px",
      background: "rgba(148, 163, 184, 0.35)",
      overflow: "hidden"
    },
    progressFill: {
      height: "100%",
      borderRadius: "999px",
      background: "linear-gradient(135deg, #38bdf8, #2563eb)"
    },
    miniCardRow: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      gap: "16px",
      marginTop: "18px"
    },
    chartPlaceholder: {
      height: "180px",
      borderRadius: "14px",
      border: "1px dashed rgba(148, 163, 184, 0.6)",
      background: "rgba(226, 232, 240, 0.5)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#64748b",
      fontWeight: 600
    },
    paginationContainer: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      marginTop: "16px",
      flexWrap: "wrap"
    },
    paginationButton: {
      padding: "6px 10px",
      borderRadius: "6px",
      border: "1px solid rgba(148, 163, 184, 0.4)",
      background: "#f8fafc",
      cursor: "pointer",
      fontWeight: 600,
      fontSize: "12px",
      transition: "all 0.2s"
    },
    paginationButtonActive: {
      background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
      color: "#f8fafc",
      border: "1px solid #2563eb"
    },
    paginationText: {
      fontSize: "13px",
      color: "#6b7280",
      fontWeight: 500
    }
  };

  useEffect(() => {
    dispatch(fetchMyOrganization());
    dispatch(fetchProjects()); 
  }, [dispatch]);

  useEffect(() => {
    if (location.state?.section) {
      setActiveSection(location.state.section);
    }
  }, [location.state]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAddMember = (e) => {
    e.preventDefault();
    dispatch(createMember(form));
    setForm({ username: "", email: "", password: "" });
  };

  const handleDelete = (id) => {
    if (window.confirm("Do you really want to delete this member?")) {
      dispatch(removeMemberThunk(id));
    }
  };

  const handleEdit = (member) => {
    const username = window.prompt("New username", member.username);
    if (username === null) return;
    const email = window.prompt("New email", member.email);
    if (email === null) return;
    dispatch(editMemberThunk({ id: member._id, data: { username, email } }));
  };

  // Filter members by search term
  const filteredMembers = teamMembers.filter((member) =>
    member.username.toLowerCase().includes(membersSearchTerm.toLowerCase()) ||
    member.email.toLowerCase().includes(membersSearchTerm.toLowerCase())
  );

  // Paginate members
  const membersTotalPages = Math.ceil(filteredMembers.length / itemsPerPage);
  const membersStartIndex = (membersCurrentPage - 1) * itemsPerPage;
  const membersEndIndex = membersStartIndex + itemsPerPage;
  const paginatedMembers = filteredMembers.slice(membersStartIndex, membersEndIndex);

  const { stats } = useSelector((state) => state.dashboard);
  const riskTasks = stats?.riskTasks || {};
  const selectedRiskTasks = selectedRiskKey
    ? riskTasks[selectedRiskKey] || []
    : [];
  const teamPerformance = stats?.teamPerformance || [];
  const riskTitleMap = {
    overdue: "Overdue",
    dueSoon: "Due Soon",
    highPriority: "High Priority"
  };
  const statusCounts = taskAnalytics.reduce((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, {});
  const taskStatusData = [
    { _id: "Todo", count: statusCounts["todo"] || 0 },
    { _id: "In Progress", count: statusCounts["in-progress"] || 0 },
    { _id: "Done", count: statusCounts["done"] || 0 }
  ];
  // Display real database notifications
  const notificationItems = activityNotifications.map((notification) => ({
    id: notification._id,
    title: notification.message,
    createdAt: notification.createdAt,
    isRead: notification.isRead,
    refId: notification.refId,
    refType: notification.refType,
    _id: notification._id
  }));

  const hasNotifications = activityNotifications.length > 0;

  useEffect(() => {
    dispatch(fetchStats());
  }, [dispatch]);

  useEffect(() => {
    setProfileForm({
      username: user?.username || "",
      email: user?.email || "",
      password: ""
    });
  }, [user]);

  useEffect(() => {
    let mounted = true;
    getTaskAnalytics()
      .then((res) => {
        if (!mounted) return;
        setTaskAnalytics(res.data || []);
        setAnalyticsError("");
      })
      .catch(() => {
        if (!mounted) return;
        setAnalyticsError("Unable to load task analytics.");
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!showNotifications) return;
    let mounted = true;
    getNotifications()
      .then((res) => {
        if (!mounted) return;
        setActivityNotifications(res.data || []);
        setActivityError("");
        // Mark all as read when opening notifications
        markAllAsRead().catch(err => console.error('Failed to mark as read:', err));
      })
      .catch(() => {
        if (!mounted) return;
        setActivityError("Unable to load notifications.");
      });
    return () => {
      mounted = false;
    };
  }, [showNotifications]);

  const handleProfileChange = (e) => {
    setProfileForm({ ...profileForm, [e.target.name]: e.target.value });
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
        const task = projects.flatMap(p => p.tasks || []).find(t => t._id === notification.refId);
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

  useEffect(() => {
    const buckets = ["overdue", "dueSoon", "highPriority"];
    const firstWithTasks = buckets.find(
      (key) => (riskTasks[key] || []).length > 0
    );
    if (firstWithTasks && selectedRiskKey !== firstWithTasks) {
      setSelectedRiskKey(firstWithTasks);
    }
  }, [riskTasks, selectedRiskKey]);
  if (loading) return <p style={{ color: "#1f2937" }}>Loading organization...</p>;

  const sectionMeta = {
    dashboard: {
      title: "Manager Dashboard",
      subtitle: user?.username
        ? `Welcome back, ${user.username}`
        : "Welcome, Manager"
    },
    projects: {
      title: "My Projects",
      subtitle: "Create and manage your team projects"
    },
    members: {
      title: "My Team Members",
      subtitle: "Add, edit, and manage your team"
    },
    reports: {
      title: "Reports & Analytics",
      subtitle: "Task trends and team performance"
    },
    settings: {
      title: "Settings",
      subtitle: "Your account and organization overview"
    }
  };
  const { title: pageTitle, subtitle: pageSubtitle } =
    sectionMeta[activeSection] || sectionMeta.dashboard;
  const memberCount = teamMembers.length + 1;
  const projectCount = projects.length;

  return (
    <div style={styles.page}>
      <aside style={styles.sidebar}>
        <div style={styles.profile}>
          <div style={styles.avatar}>
            {user?.avatarUrl && (
              <img src={user.avatarUrl} alt="Profile" style={styles.avatarImg} />
            )}
          </div>
          <div style={styles.profileText}>
            <strong>{user?.username || "Manager"}</strong>
            <span style={{ fontSize: "13px", opacity: 0.85 }}>
              {user?.email || "manager@gmail.com"}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveSection("dashboard")}
          style={{
            ...styles.navItem,
            ...(activeSection !== "dashboard" ? styles.navMuted : {})
          }}
        >
          Dashboard
        </button>
        <button
          type="button"
          onClick={() => setActiveSection("projects")}
          style={{
            ...styles.navItem,
            ...(activeSection !== "projects" ? styles.navMuted : {})
          }}
        >
          My Projects
        </button>
        <button
          type="button"
          onClick={() => setActiveSection("members")}
          style={{
            ...styles.navItem,
            ...(activeSection !== "members" ? styles.navMuted : {})
          }}
        >
          My Team Members
        </button>
        <button
          type="button"
          onClick={() => setActiveSection("reports")}
          style={{
            ...styles.navItem,
            ...(activeSection !== "reports" ? styles.navMuted : {})
          }}
        >
          Reports & Analytics
        </button>
        <button
          type="button"
          onClick={() => setActiveSection("settings")}
          style={{
            ...styles.navItem,
            ...(activeSection !== "settings" ? styles.navMuted : {})
          }}
        >
          Settings
        </button>
      </aside>

      <main style={styles.main}>
        <div style={styles.topbar}>
          <div style={styles.header}>
            <h2 style={styles.title}>{pageTitle}</h2>
            <p style={styles.subtitle}>{pageSubtitle}</p>
          </div>
          <div style={styles.iconRow}>
            <button
              type="button"
              style={styles.notificationBtn}
              title="Notifications"
              onClick={() => {
                setShowNotifications((prev) => !prev);
                setShowProfile(false);
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1f2937"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 8a6 6 0 10-12 0c0 7-3 7-3 7h18s-3 0-3-7" />
                <path d="M13.73 21a2 2 0 01-3.46 0" />
              </svg>
              {hasNotifications && <span style={styles.notificationDot} />}
            </button>
            <button
              type="button"
              style={styles.profileBtn}
              title="Update Profile"
              onClick={() => {
                setShowProfile((prev) => !prev);
                setShowNotifications(false);
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1f2937"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4z" />
                <path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6" />
                <path d="M18.5 3.5v3" />
                <path d="M17 5h3" />
              </svg>
            </button>
            {showNotifications && (
              <div style={styles.dropdownPanel}>
                <div style={styles.dropdownTitle}>Notifications</div>
                {activityError && (
                  <div style={styles.dropdownMuted}>{activityError}</div>
                )}
                {notificationItems.length === 0 ? (
                  <div style={styles.dropdownMuted}>No notifications right now.</div>
                ) : (
                  notificationItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNotificationClick(item)}
                      style={{
                        ...styles.dropdownItem,
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        background: item.isRead 
                          ? "rgba(248, 250, 252, 0.9)"
                          : "rgba(37, 99, 235, 0.12)",
                        border: item.isRead
                          ? "1px solid rgba(148, 163, 184, 0.35)"
                          : "1px solid rgba(37, 99, 235, 0.35)",
                        textAlign: "left",
                        padding: styles.dropdownItem.padding
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = item.isRead
                          ? "rgba(248, 250, 252, 0.95)"
                          : "rgba(37, 99, 235, 0.18)";
                        e.currentTarget.style.transform = "translateX(4px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = item.isRead
                          ? "rgba(248, 250, 252, 0.9)"
                          : "rgba(37, 99, 235, 0.12)";
                        e.currentTarget.style.transform = "translateX(0)";
                      }}
                    >
                      <div style={{ fontWeight: 600, marginBottom: "4px" }}>
                        {item.title}
                      </div>
                      <div style={styles.dropdownMuted}>
                        {new Date(item.createdAt).toLocaleString()}
                      </div>
                      {!item.isRead && (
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
                <form onSubmit={handleProfileSubmit} style={styles.profileForm}>
                  <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <div style={styles.avatarPreview}>
                      {user?.avatarUrl ? (
                        <img
                          src={user.avatarUrl}
                          alt="Profile"
                          style={styles.avatarPreviewImg}
                        />
                      ) : null}
                    </div>
                    <div style={{ display: "grid", gap: "6px", flex: 1 }}>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        style={styles.fileInput}
                      />
                      {avatarUploading && (
                        <div style={styles.dropdownMuted}>Uploading...</div>
                      )}
                      {avatarError && (
                        <div style={styles.profileError}>{avatarError}</div>
                      )}
                    </div>
                  </div>
                  <input
                    type="text"
                    name="username"
                    placeholder="Username"
                    value={profileForm.username}
                    onChange={handleProfileChange}
                    style={styles.profileInput}
                    required
                  />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={profileForm.email}
                    onChange={handleProfileChange}
                    style={styles.profileInput}
                    required
                  />
                  <input
                    type="password"
                    name="password"
                    placeholder="New password (optional)"
                    value={profileForm.password}
                    onChange={handleProfileChange}
                    style={styles.profileInput}
                  />
                  <button type="submit" style={styles.profileButton}>
                    Update Profile
                  </button>
                  {profileStatus && (
                    <div style={styles.profileStatus}>{profileStatus}</div>
                  )}
                  {profileError && (
                    <div style={styles.profileError}>{profileError}</div>
                  )}
                </form>
              </div>
            )}
          </div>
        </div>

        {activeSection === "dashboard" && (
          <>
            <div style={styles.statsGrid}>
              <div
                style={{
                  ...styles.statCard,
                  background: "linear-gradient(135deg, #3b82f6, #1e40af)"
                }}
              >
                <div>
                  <div style={styles.statTitle}>My Projects</div>
                  <p style={styles.statValue}>{stats?.totalProjects ?? projects.length}</p>
                </div>
                <div style={styles.iconBubble} />
              </div>
              <div
                style={{
                  ...styles.statCard,
                  background: "linear-gradient(135deg, #0f766e, #0ea5a0)"
                }}
              >
                <div>
                  <div style={styles.statTitle}>My Team Members</div>
                  <p style={styles.statValue}>{stats?.totalMembers ?? teamMembers.length}</p>
                </div>
                <div style={styles.iconBubble} />
              </div>
              <div
                style={{
                  ...styles.statCard,
                  background: "linear-gradient(135deg, #f97316, #ea580c)"
                }}
              >
                <div>
                  <div style={styles.statTitle}>Tasks At Risk (AI)</div>
                  <p style={styles.statValue}>{stats?.tasksAtRisk ?? 0}</p>
                </div>
                <div style={styles.iconBubble} />
              </div>
              <div
                style={{
                  ...styles.statCard,
                  background: "linear-gradient(135deg, #0f766e, #0f766e)"
                }}
              >
                <div>
                  <div style={styles.statTitle}>Completed Tasks</div>
                  <p style={styles.statValue}>{stats?.completedTasks ?? 0}</p>
                </div>
                <div style={styles.iconBubble} />
              </div>
            </div>

            <div style={styles.miniCardRow}>
              <div style={styles.card}>
                <h3 style={{ marginTop: 0 }}>AI Task Delay Risk</h3>
                <div style={styles.chartPlaceholder}>
                  <TaskChart data={stats} onSelect={setSelectedRiskKey} />
                </div>
                <div style={{ marginTop: "12px", color: "#475569" }}>
                  <div style={{ fontWeight: 600, marginBottom: "6px" }}>
                    {riskTitleMap[selectedRiskKey] || "Select a segment"} Projects
                  </div>
                  {selectedRiskTasks.length === 0 ? (
                    <div style={{ fontSize: "13px", color: "#94a3b8" }}>
                      No tasks in this category. Make sure tasks have deadlines
                      and are not marked done.
                    </div>
                  ) : (
                    <ul style={{ margin: 0, paddingLeft: "18px" }}>
                      {selectedRiskTasks.map((task) => (
                        <li key={task.taskId} style={{ marginBottom: "4px" }}>
                          {task.title || "Untitled Task"}
                          {task.projectName ? ` — ${task.projectName}` : ""}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              <div style={styles.card}>
                <h3 style={{ marginTop: 0 }}>Team Performance</h3>
                {teamPerformance.length === 0 ? (
                  <div style={{ fontSize: "13px", color: "#94a3b8" }}>
                    No completed tasks with deadlines yet.
                  </div>
                ) : (
                  <div style={{ display: "grid", gap: "10px" }}>
                    {teamPerformance.map((member) => (
                      <div key={member.memberId}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontWeight: 600,
                            marginBottom: "6px"
                          }}
                        >
                          <span>{member.username || "Member"}</span>
                          <span>{member.onTimeRate}%</span>
                        </div>
                        <div style={styles.progressTrack}>
                          <div
                            style={{
                              ...styles.progressFill,
                              width: `${member.onTimeRate}%`
                            }}
                          />
                        </div>
                        <div style={{ fontSize: "12px", color: "#6b7280" }}>
                          {member.completedOnTime}/{member.completedTotal} on time
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {activeSection === "projects" && (
          <ProjectSection styles={styles} projects={projects} />
        )}

        {activeSection === "members" && (
          <div style={styles.card}>
            <div style={styles.tableHeader}>
              <h3 style={{ margin: 0 }}>My Team Members</h3>
              <div style={styles.searchRow}>
                <input
                  type="text"
                  placeholder="Search employees..."
                  value={membersSearchTerm}
                  onChange={(e) => {
                    setMembersSearchTerm(e.target.value);
                    setMembersCurrentPage(1);
                  }}
                  style={styles.search}
                />
                <button type="button" style={styles.button}>
                  + Add Team Member
                </button>
              </div>
            </div>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Team Member</th>
                  <th style={styles.th}>Role</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedMembers.map((m) => (
                  <tr key={m._id}>
                    <td style={styles.td}>
                      <div style={{ fontWeight: 600 }}>{m.username}</div>
                      <div style={{ fontSize: "12px", color: "#6b7280" }}>
                        {m.email}
                      </div>
                    </td>
                    <td style={styles.td}>
                      <span style={styles.pill}>
                        {m.role === "manager" ? "Manager" : "Employee"}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <button
                        type="button"
                        style={{ ...styles.button, ...styles.secondaryBtn, marginRight: "8px" }}
                        onClick={() => handleEdit(m)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        style={{ ...styles.button, ...styles.dangerBtn }}
                        onClick={() => handleDelete(m._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {paginatedMembers.length === 0 && (
              <div style={{ textAlign: "center", padding: "20px", color: "#94a3b8" }}>
                No team members found matching your search.
              </div>
            )}

            {membersTotalPages > 1 && (
              <div style={styles.paginationContainer}>
                <button
                  type="button"
                  style={{
                    ...styles.paginationButton,
                    ...(membersCurrentPage === 1 ? { opacity: 0.5, cursor: "not-allowed" } : {})
                  }}
                  onClick={() => setMembersCurrentPage(Math.max(1, membersCurrentPage - 1))}
                  disabled={membersCurrentPage === 1}
                >
                  ← Previous
                </button>
                {Array.from({ length: membersTotalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    style={{
                      ...styles.paginationButton,
                      ...(membersCurrentPage === page ? styles.paginationButtonActive : {})
                    }}
                    onClick={() => setMembersCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}
                <button
                  type="button"
                  style={{
                    ...styles.paginationButton,
                    ...(membersCurrentPage === membersTotalPages ? { opacity: 0.5, cursor: "not-allowed" } : {})
                  }}
                  onClick={() => setMembersCurrentPage(Math.min(membersTotalPages, membersCurrentPage + 1))}
                  disabled={membersCurrentPage === membersTotalPages}
                >
                  Next →
                </button>
                <span style={styles.paginationText}>
                  Page {membersCurrentPage} of {membersTotalPages}
                </span>
              </div>
            )}

            <div style={{ marginTop: "16px" }}>
              <h4 style={{ margin: "0 0 8px" }}>Add New Member</h4>
              <form onSubmit={handleAddMember} style={styles.formRow}>
                <input
                  type="text"
                  name="username"
                  placeholder="Username"
                  value={form.username}
                  onChange={handleChange}
                  style={styles.input}
                  required
                />
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={handleChange}
                  style={styles.input}
                  required
                />
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={handleChange}
                  style={styles.input}
                  required
                />
                <button type="submit" style={styles.button}>
                  Add Member
                </button>
              </form>
            </div>
          </div>
        )}

        {activeSection === "reports" && (
          <div style={styles.grid}>
            <div style={styles.card}>
              <h3 style={{ marginTop: 0 }}>Task Analytics</h3>
              {analyticsError ? (
                <div style={{ fontSize: "13px", color: "#ef4444" }}>
                  {analyticsError}
                </div>
              ) : (
                <div style={{ height: "220px" }}>
                  <TaskChart data={taskStatusData} />
                </div>
              )}
            </div>
            <div style={styles.card}>
              <h3 style={{ marginTop: 0 }}>Team Performance</h3>
              {teamPerformance.length === 0 ? (
                <div style={{ fontSize: "13px", color: "#94a3b8" }}>
                  No completed tasks with deadlines yet.
                </div>
              ) : (
                <div style={{ display: "grid", gap: "10px" }}>
                  {teamPerformance.map((member) => (
                    <div key={member.memberId}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontWeight: 600,
                          marginBottom: "6px"
                        }}
                      >
                        <span>{member.username || "Member"}</span>
                        <span>{member.onTimeRate}%</span>
                      </div>
                      <div style={styles.progressTrack}>
                        <div
                          style={{
                            ...styles.progressFill,
                            width: `${member.onTimeRate}%`
                          }}
                        />
                      </div>
                      <div style={{ fontSize: "12px", color: "#6b7280" }}>
                        {member.completedOnTime}/{member.completedTotal} on time
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeSection === "settings" && (
          <div style={styles.settingsWrap}>
            <div style={styles.settingsHero}>
              <span style={styles.settingsHeroGlow} aria-hidden="true" />
              <div style={styles.settingsHeroLeft}>
                <div style={styles.settingsHeroAvatar}>
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt=""
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <span>
                      {(user?.username || "M").charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <h3 style={styles.settingsHeroName}>
                    {user?.username || "Manager"}
                  </h3>
                  <p style={styles.settingsHeroEmail}>
                    {user?.email || "manager@company.com"}
                  </p>
                  <span style={styles.settingsRoleBadge}>Manager</span>
                </div>
              </div>
              <button
                type="button"
                style={styles.settingsEditBtn}
                onClick={() => {
                  setShowProfile(true);
                  setShowNotifications(false);
                }}
              >
                Edit profile
              </button>
            </div>

            <div style={styles.settingsGrid}>
              <div style={styles.settingsPanel}>
                <div style={styles.settingsPanelHeader}>
                  <div
                    style={styles.settingsPanelIcon(
                      "rgba(37, 99, 235, 0.12)",
                      "#2563eb"
                    )}
                  >
                    👤
                  </div>
                  <div>
                    <h4 style={styles.settingsPanelTitle}>Account</h4>
                    <p style={styles.settingsPanelSub}>Your login details</p>
                  </div>
                </div>
                <div style={styles.settingsInfoRow}>
                  <span style={styles.settingsInfoLabel}>Username</span>
                  <span style={styles.settingsInfoValue}>
                    {user?.username || "—"}
                  </span>
                </div>
                <div style={styles.settingsInfoRow}>
                  <span style={styles.settingsInfoLabel}>Email</span>
                  <span style={styles.settingsInfoValue}>
                    {user?.email || "—"}
                  </span>
                </div>
                <div style={styles.settingsInfoRow}>
                  <span style={styles.settingsInfoLabel}>Role</span>
                  <span style={styles.settingsInfoValue}>Manager</span>
                </div>
              </div>

              <div style={styles.settingsPanel}>
                <div style={styles.settingsPanelHeader}>
                  <div
                    style={styles.settingsPanelIcon(
                      "rgba(14, 165, 233, 0.12)",
                      "#0284c7"
                    )}
                  >
                    🏢
                  </div>
                  <div>
                    <h4 style={styles.settingsPanelTitle}>Organization</h4>
                    <p style={styles.settingsPanelSub}>Your workspace</p>
                  </div>
                </div>
                <div style={styles.settingsInfoRow}>
                  <span style={styles.settingsInfoLabel}>Company</span>
                  <span style={styles.settingsInfoValue}>
                    {organization?.name || "My Organization"}
                  </span>
                </div>
                <div style={styles.settingsStatRow}>
                  <div
                    style={styles.settingsStatBox(["#0ea5e9", "#0284c7"])}
                  >
                    <div style={styles.settingsStatLabel}>Team members</div>
                    <p style={styles.settingsStatValue}>{memberCount}</p>
                  </div>
                  <div
                    style={styles.settingsStatBox(["#6366f1", "#4f46e5"])}
                  >
                    <div style={styles.settingsStatLabel}>Projects</div>
                    <p style={styles.settingsStatValue}>{projectCount}</p>
                  </div>
                </div>
              </div>
            </div>

            <p style={styles.settingsHint}>
              Tip: Use <strong>Edit profile</strong> above or the profile icon in
              the top-right to change your photo, username, email, or password.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
