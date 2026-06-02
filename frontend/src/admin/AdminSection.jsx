import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAdminOverview } from "../api/dashboardApi";
import { listAllUsers, deleteUser } from "../api/userApi";
import { getAllProjectsAdmin, deleteProject } from "../api/projectApi";
import { deleteOrganization } from "../api/organizationApi";
import { dashboardStyles } from "../styles/dashboardStyles";

const styles = dashboardStyles;

export default function AdminSection({ title }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [payload, setPayload] = useState(null);

  const handleDeleteOrganization = async (orgId, orgName) => {
    if (window.confirm(`Are you sure you want to delete "${orgName}"?`)) {
      try {
        await deleteOrganization(orgId);
        setPayload((prev) => ({
          ...prev,
          data: prev.data.filter((org) => org.id !== orgId),
        }));
      } catch (err) {
        setError(err.response?.data?.error || "Failed to delete organization");
      }
    }
  };

  const handleDeleteManager = async (managerId, managerName) => {
    if (window.confirm(`Are you sure you want to delete manager "${managerName}"?`)) {
      try {
        await deleteUser(managerId);
        setPayload((prev) => ({
          ...prev,
          data: prev.data.filter((u) => u._id !== managerId),
        }));
      } catch (err) {
        setError(err.response?.data?.error || "Failed to delete manager");
      }
    }
  };

  const handleDeleteProject = async (projectId, projectName) => {
    if (window.confirm(`Are you sure you want to delete project "${projectName}"?`)) {
      try {
        await deleteProject(projectId);
        setPayload((prev) => ({
          ...prev,
          data: prev.data.filter((p) => p._id !== projectId),
        }));
      } catch (err) {
        setError(err.response?.data?.error || "Failed to delete project");
      }
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      setPayload(null);
      try {
        if (title === "Organizations") {
          const res = await getAdminOverview();
          if (!cancelled) setPayload({ type: "orgs", data: res.data.organizations });
        } else if (title === "Managers") {
          const res = await listAllUsers();
          const managers = (res.data || []).filter((u) => u.role === "manager");
          if (!cancelled) setPayload({ type: "managers", data: managers });
        } else if (title === "Projects") {
          const res = await getAllProjectsAdmin();
          if (!cancelled) setPayload({ type: "projects", data: res.data });
        } else {
          if (!cancelled) setPayload({ type: "settings", data: null });
        }
      } catch (e) {
        if (!cancelled) {
          setError(
            e.response?.data?.error || e.message || "Failed to load this section."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [title]);

  const renderActions = (onEdit, onDelete) => (
    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
      <button type="button" onClick={onEdit} style={styles.linkBtn}>
        Edit
      </button>
      <button type="button" onClick={onDelete} style={styles.dangerLinkBtn}>
        Delete
      </button>
    </div>
  );

  return (
    <div style={styles.card}>
      {loading && <p style={styles.muted}>Loading…</p>}
      {error && <p style={styles.error}>{error}</p>}

      {!loading && !error && payload?.type === "settings" && (
        <p style={styles.muted}>
          Use the logout control above to end your session. Further system settings
          can be added here when backend endpoints exist.
        </p>
      )}

      {!loading && !error && payload?.type === "orgs" && (
        <>
          {!payload.data || payload.data.length === 0 ? (
            <p style={styles.muted}>No organizations yet.</p>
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
                {payload.data.map((org) => (
                  <tr key={String(org.id)}>
                    <td style={styles.td}>
                      <div style={{ fontWeight: 600 }}>{org.name}</div>
                    </td>
                    <td style={styles.td}>{org.managerName}</td>
                    <td style={styles.td}>{org.memberCount}</td>
                    <td style={styles.td}>{org.projectCount}</td>
                    <td style={styles.td}>
                      {renderActions(
                        () => navigate(`/admin/organizations/edit/${org.id}`),
                        () => handleDeleteOrganization(org.id, org.name)
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      {!loading && !error && payload?.type === "managers" && (
        <>
          {!payload.data || payload.data.length === 0 ? (
            <p style={styles.muted}>No managers.</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {payload.data.map((u) => (
                  <tr key={u._id}>
                    <td style={styles.td}>
                      <div style={{ fontWeight: 600 }}>{u.username || "—"}</div>
                    </td>
                    <td style={styles.td}>{u.email || "—"}</td>
                    <td style={styles.td}>
                      {renderActions(
                        () => navigate(`/admin/managers/edit/${u._id}`),
                        () => handleDeleteManager(u._id, u.username)
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      {!loading && !error && payload?.type === "projects" && (
        <>
          {!payload.data || payload.data.length === 0 ? (
            <p style={styles.muted}>No projects yet.</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Organization</th>
                  <th style={styles.th}>Manager</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {payload.data.map((p) => (
                  <tr key={p._id}>
                    <td style={styles.td}>
                      <div style={{ fontWeight: 600 }}>{p.name || "—"}</div>
                    </td>
                    <td style={styles.td}>{p.organizationId?.name || "—"}</td>
                    <td style={styles.td}>
                      {p.managerId?.username || p.managerId?.email || "—"}
                    </td>
                    <td style={styles.td}>{p.status || "—"}</td>
                    <td style={styles.td}>
                      {renderActions(
                        () => navigate(`/admin/projects/edit/${p._id}`),
                        () => handleDeleteProject(p._id, p.name)
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  );
}
