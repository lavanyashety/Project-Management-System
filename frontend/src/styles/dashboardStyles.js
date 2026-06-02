/** Shared layout and UI styles for manager, member, and admin dashboards */
export const dashboardStyles = {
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
    background:
      "linear-gradient(180deg, #2b4a9d 0%, #1e3a8a 50%, #1e40af 100%)",
    color: "#e5e7eb",
    padding: "28px 20px",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    boxShadow: "12px 0 30px rgba(15, 23, 42, 0.25)",
  },
  profile: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "8px",
  },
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
    flexShrink: 0,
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
    textDecoration: "none",
    width: "100%",
    boxSizing: "border-box",
    fontSize: "14px",
  },
  navMuted: { background: "transparent", opacity: 0.85, fontWeight: 500 },
  main: { flex: 1, padding: "28px 32px 40px", boxSizing: "border-box", minWidth: 0 },
  topbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "16px",
    marginBottom: "22px",
  },
  title: { fontSize: "28px", fontWeight: 700, margin: 0, letterSpacing: "0.3px" },
  subtitle: { margin: "6px 0 0", color: "#6b7280" },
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
  cardTitle: { marginTop: 0, marginBottom: "12px", fontSize: "18px", fontWeight: 700 },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "12px",
    color: "#1f2937",
  },
  th: {
    textAlign: "left",
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "1px",
    color: "#6b7280",
    borderBottom: "1px solid rgba(148, 163, 184, 0.4)",
    padding: "12px 8px",
  },
  td: {
    borderBottom: "1px solid rgba(148, 163, 184, 0.25)",
    padding: "12px 8px",
    verticalAlign: "middle",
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
    fontSize: "13px",
  },
  secondaryBtn: {
    background: "linear-gradient(135deg, #94a3b8, #64748b)",
    color: "#0f172a",
  },
  dangerBtn: {
    background: "linear-gradient(135deg, #f97316, #ef4444)",
  },
  linkBtn: {
    background: "transparent",
    border: "none",
    color: "#2563eb",
    fontWeight: 600,
    cursor: "pointer",
    padding: "4px 8px",
    fontSize: "13px",
    boxShadow: "none",
  },
  dangerLinkBtn: {
    background: "transparent",
    border: "none",
    color: "#dc2626",
    fontWeight: 600,
    cursor: "pointer",
    padding: "4px 8px",
    fontSize: "13px",
    boxShadow: "none",
  },
  input: {
    width: "100%",
    border: "1px solid rgba(148, 163, 184, 0.4)",
    borderRadius: "10px",
    padding: "10px 12px",
    fontSize: "14px",
    boxSizing: "border-box",
    background: "#fff",
    color: "#1f2937",
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: 600,
    marginBottom: "6px",
    color: "#374151",
  },
  muted: { fontSize: "14px", color: "#94a3b8" },
  error: { fontSize: "14px", color: "#dc2626", fontWeight: 500 },
  gridTwo: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "18px",
  },
  shortcutGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
    gap: "12px",
  },
  shortcutBtn: (gradient) => ({
    padding: "16px 12px",
    borderRadius: "12px",
    background: gradient,
    color: "#f8fafc",
    fontWeight: 600,
    fontSize: "13px",
    textAlign: "center",
    textDecoration: "none",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
    boxShadow: "0 12px 24px rgba(15, 23, 42, 0.15)",
  }),
};

export function getAdminPageMeta(pathname, username) {
  const welcome = username ? `Welcome, ${username}` : "Welcome";
  if (pathname === "/admin" || pathname === "/admin/") {
    return { title: "Admin Dashboard", subtitle: welcome };
  }
  if (pathname.startsWith("/admin/organizations/edit")) {
    return { title: "Edit organization", subtitle: "Update organization details" };
  }
  if (pathname === "/admin/organizations") {
    return {
      title: "Organizations",
      subtitle: "Organizations registered in the system.",
    };
  }
  if (pathname.startsWith("/admin/managers/edit")) {
    return { title: "Edit manager", subtitle: "Update manager account details" };
  }
  if (pathname === "/admin/managers") {
    return { title: "Managers", subtitle: "User accounts with the manager role." };
  }
  if (pathname.startsWith("/admin/projects/edit")) {
    return { title: "Edit project", subtitle: "Update project details" };
  }
  if (pathname === "/admin/projects") {
    return { title: "Projects", subtitle: "Projects across all organizations." };
  }
  if (pathname === "/admin/system-analysis") {
    return {
      title: "System analysis",
      subtitle: "Performance by organization and overdue work.",
    };
  }
  if (pathname === "/admin/settings") {
    return { title: "Settings", subtitle: "Account and session settings." };
  }
  return { title: "Admin", subtitle: welcome };
}
