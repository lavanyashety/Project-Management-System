import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAdminOverview } from "./api/dashboardApi";
import { deleteOrganization } from "./api/organizationApi";
import { dashboardStyles } from "./styles/dashboardStyles";

const styles = dashboardStyles;

const STATUS_LABELS = {
  todo: "To do",
  "in-progress": "In progress",
  done: "Done",
};

const STATUS_COLORS = {
  todo: "#9ca3af",
  "in-progress": "#f59e0b",
  done: "#059669",
};

const STAT_BOXES = [
  {
    key: "organizations",
    label: "Organizations",
    gradient: "linear-gradient(135deg, #3b82f6, #1e40af)",
  },
  {
    key: "managers",
    label: "Managers",
    gradient: "linear-gradient(135deg, #10b981, #047857)",
  },
  {
    key: "members",
    label: "Members",
    gradient: "linear-gradient(135deg, #f97316, #ea580c)",
  },
  {
    key: "projects",
    label: "Projects",
    gradient: "linear-gradient(135deg, #8b5cf6, #6d28d9)",
  },
  {
    key: "overdueTasks",
    label: "Overdue tasks",
    gradient: "linear-gradient(135deg, #ef4444, #b91c1c)",
  },
  {
    key: "openTasks",
    label: "Open tasks",
    gradient: "linear-gradient(135deg, #14b8a6, #0f766e)",
  },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getAdminOverview();
        if (!cancelled) setData(res.data);
      } catch (e) {
        if (!cancelled) {
          setError(
            e.response?.data?.error ||
              e.message ||
              "Could not load admin overview."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDeleteOrganization = async (orgId, orgName) => {
    if (window.confirm(`Are you sure you want to delete "${orgName}"?`)) {
      try {
        await deleteOrganization(orgId);
        setData((prev) => ({
          ...prev,
          organizations: prev.organizations.filter((org) => org.id !== orgId),
        }));
      } catch (err) {
        setError(err.response?.data?.error || "Failed to delete organization");
      }
    }
  };

  if (loading) {
    return (
      <div style={styles.card}>
        <p style={styles.muted}>Loading overview…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.card}>
        <p style={styles.error}>{error}</p>
      </div>
    );
  }

  const c = data?.counts || {};
  const organizations = data?.organizations || [];
  const tasksByStatus = data?.tasksByStatus || {
    todo: 0,
    "in-progress": 0,
    done: 0,
  };
  const recentManagers = data?.recentManagers || [];
  const taskTotal =
    (tasksByStatus.todo || 0) +
    (tasksByStatus["in-progress"] || 0) +
    (tasksByStatus.done || 0);

  return (
    <div>
      <div style={styles.statsGrid}>
        {STAT_BOXES.map((stat) => {
          const value = c[stat.key] ?? 0;
          return (
            <div
              key={stat.key}
              style={{ ...styles.statCard, background: stat.gradient }}
            >
              <div>
                <div style={styles.statTitle}>{stat.label}</div>
                <p style={styles.statValue}>{value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div style={styles.gridTwo}>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Organizations</h3>
            {organizations.length === 0 ? (
              <p style={styles.muted}>No organizations registered yet.</p>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Name</th>
                    <th style={styles.th}>Manager</th>
                    <th style={styles.th}>Members</th>
                    <th style={styles.th}>Projects</th>
                    <th style={styles.th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {organizations.map((org) => (
                    <tr key={org.id}>
                      <td style={styles.td}>
                        <div style={{ fontWeight: 600 }}>{org.name}</div>
                      </td>
                      <td style={styles.td}>{org.managerName}</td>
                      <td style={styles.td}>{org.memberCount}</td>
                      <td style={styles.td}>{org.projectCount}</td>
                      <td style={styles.td}>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/admin/organizations/edit/${org.id}`)
                            }
                            style={styles.linkBtn}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteOrganization(org.id, org.name)
                            }
                            style={styles.dangerLinkBtn}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Recently registered managers</h3>
            {recentManagers.length === 0 ? (
              <p style={styles.muted}>No managers yet.</p>
            ) : (
              <div style={{ display: "grid", gap: "12px" }}>
                {recentManagers.map((u) => {
                  const name = (u.username || "").trim() || "—";
                  const initial = name.charAt(0).toUpperCase();
                  return (
                    <div
                      key={u._id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        paddingBottom: "12px",
                        borderBottom: "1px solid rgba(148, 163, 184, 0.25)",
                      }}
                    >
                      <div
                        style={{
                          width: "40px",
                          height: "40px",
                          borderRadius: "50%",
                          background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#fff",
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        {initial}
                      </div>
                      <div style={{ fontWeight: 600 }}>{name}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Tasks by status</h3>
            {taskTotal === 0 ? (
              <p style={styles.muted}>No tasks in the system yet.</p>
            ) : (
              <div style={{ display: "grid", gap: "16px" }}>
                {["todo", "in-progress", "done"].map((key) => {
                  const count = tasksByStatus[key] || 0;
                  const pct = Math.round((count / taskTotal) * 100);
                  return (
                    <div key={key}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginBottom: "8px",
                          fontSize: "14px",
                          fontWeight: 600,
                        }}
                      >
                        <span>{STATUS_LABELS[key]}</span>
                        <span>
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div
                        style={{
                          width: "100%",
                          height: "10px",
                          borderRadius: "999px",
                          background: "rgba(148, 163, 184, 0.35)",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            height: "100%",
                            width: `${pct}%`,
                            background: STATUS_COLORS[key],
                            borderRadius: "999px",
                            transition: "width 0.3s ease",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Shortcuts</h3>
            <div style={styles.shortcutGrid}>
              <Link
                to="/admin/organizations"
                style={styles.shortcutBtn(
                  "linear-gradient(135deg, #3b82f6, #1e40af)"
                )}
              >
                <span style={{ fontSize: "22px" }}>🏢</span>
                Organizations
              </Link>
              <Link
                to="/admin/managers"
                style={styles.shortcutBtn(
                  "linear-gradient(135deg, #10b981, #047857)"
                )}
              >
                <span style={{ fontSize: "22px" }}>👥</span>
                Managers
              </Link>
              <Link
                to="/admin/system-analysis"
                style={styles.shortcutBtn(
                  "linear-gradient(135deg, #8b5cf6, #6d28d9)"
                )}
              >
                <span style={{ fontSize: "22px" }}>📊</span>
                System Analysis
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
