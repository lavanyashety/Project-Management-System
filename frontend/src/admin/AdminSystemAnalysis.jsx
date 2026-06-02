import { useEffect, useState } from "react";
import { getAdminSystemAnalysis } from "../api/dashboardApi";
import { dashboardStyles } from "../styles/dashboardStyles";

const styles = dashboardStyles;

export default function AdminSystemAnalysis() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getAdminSystemAnalysis();
        if (!cancelled) setData(res.data);
      } catch (e) {
        if (!cancelled) {
          setError(
            e.response?.data?.error ||
              e.message ||
              "Could not load system analysis."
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

  const orgRows = data?.organizationPerformance ?? [];
  const overdueRows = data?.overdueTasksList ?? [];

  if (loading) {
    return (
      <div style={styles.card}>
        <p style={styles.muted}>Loading…</p>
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

  if (!data) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <section style={styles.card}>
        <h3 style={styles.cardTitle}>Organization performance</h3>
        {orgRows.length === 0 ? (
          <p style={styles.muted}>No organizations yet.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Organization</th>
                <th style={styles.th}>Projects</th>
                <th style={styles.th}>Total tasks</th>
                <th style={styles.th}>Completed</th>
                <th style={styles.th}>Open</th>
                <th style={styles.th}>Overdue</th>
                <th style={styles.th}>Completion</th>
              </tr>
            </thead>
            <tbody>
              {orgRows.map((row) => (
                <tr key={String(row.organizationId)}>
                  <td style={styles.td}>
                    <div style={{ fontWeight: 600 }}>{row.organizationName}</div>
                  </td>
                  <td style={styles.td}>{row.projectsCount}</td>
                  <td style={styles.td}>{row.totalTasks}</td>
                  <td style={styles.td}>{row.completedTasks}</td>
                  <td style={styles.td}>{row.openTasks}</td>
                  <td style={styles.td}>
                    {row.overdueTasks > 0 ? (
                      <span style={{ color: "#dc2626", fontWeight: 600 }}>
                        {row.overdueTasks}
                      </span>
                    ) : (
                      row.overdueTasks
                    )}
                  </td>
                  <td style={styles.td}>{row.completionRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section style={styles.card}>
        <h3 style={styles.cardTitle}>Overdue tasks</h3>
        {overdueRows.length === 0 ? (
          <p style={styles.muted}>No overdue tasks right now.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Task</th>
                <th style={styles.th}>Organization</th>
                <th style={styles.th}>Project</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Priority</th>
                <th style={styles.th}>Deadline</th>
              </tr>
            </thead>
            <tbody>
              {overdueRows.map((row) => (
                <tr key={String(row.id)}>
                  <td style={styles.td}>
                    <div style={{ fontWeight: 600 }}>{row.title}</div>
                  </td>
                  <td style={styles.td}>{row.organizationName}</td>
                  <td style={styles.td}>{row.projectName}</td>
                  <td style={styles.td}>{row.status}</td>
                  <td style={styles.td}>{row.priority}</td>
                  <td style={{ ...styles.td, color: "#b91c1c", fontWeight: 600 }}>
                    {row.deadline
                      ? new Date(row.deadline).toLocaleString()
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
