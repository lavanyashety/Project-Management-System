import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getAllProjectsAdmin, updateProject } from "../api/projectApi";
import { dashboardStyles } from "../styles/dashboardStyles";

const styles = dashboardStyles;

export default function AdminEditProject() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getAllProjectsAdmin();
        const proj = res.data.find((p) => p._id === id);
        if (!proj) {
          setError("Project not found");
        } else if (!cancelled) {
          setProject(proj);
          setFormData({
            name: proj.name || "",
            status: proj.status || "",
          });
        }
      } catch (e) {
        if (!cancelled) {
          setError(
            e.response?.data?.error || e.message || "Could not load project."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleUpdate = async () => {
    setUpdating(true);
    setError(null);
    try {
      await updateProject(id, formData);
      alert("Project updated successfully");
      navigate("/admin/projects");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update project");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.card}>
        <p style={styles.muted}>Loading…</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div style={styles.card}>
        {error && <p style={styles.error}>{error}</p>}
        {!error && <p style={styles.muted}>Project not found.</p>}
        <button
          type="button"
          onClick={() => navigate("/admin/projects")}
          style={{ ...styles.button, ...styles.secondaryBtn, marginTop: "12px" }}
        >
          Back to projects
        </button>
      </div>
    );
  }

  return (
    <div style={styles.card}>
      {error && <p style={{ ...styles.error, marginBottom: "12px" }}>{error}</p>}
      <div style={{ display: "grid", gap: "16px", maxWidth: "480px" }}>
        <div>
          <label style={styles.label}>Project name</label>
          <input
            type="text"
            value={formData.name || ""}
            onChange={(e) => handleInputChange("name", e.target.value)}
            style={styles.input}
          />
        </div>
        <div>
          <label style={styles.label}>Status</label>
          <select
            value={formData.status || ""}
            onChange={(e) => handleInputChange("status", e.target.value)}
            style={styles.input}
          >
            <option value="">Select status</option>
            <option value="active">Active</option>
            <option value="on-hold">On Hold</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div>
          <label style={styles.label}>Organization</label>
          <div
            style={{
              ...styles.input,
              background: "#f8fafc",
              color: "#64748b",
            }}
          >
            {project?.organizationId?.name || "—"}
          </div>
        </div>
        <div>
          <label style={styles.label}>Manager</label>
          <div
            style={{
              ...styles.input,
              background: "#f8fafc",
              color: "#64748b",
            }}
          >
            {project?.managerId?.username || project?.managerId?.email || "—"}
          </div>
        </div>
        <div style={{ display: "flex", gap: "10px", paddingTop: "8px" }}>
          <button
            type="button"
            onClick={() => navigate("/admin/projects")}
            style={{ ...styles.button, ...styles.secondaryBtn }}
          >
            Back
          </button>
          <button
            type="button"
            onClick={handleUpdate}
            disabled={updating}
            style={{
              ...styles.button,
              opacity: updating ? 0.6 : 1,
              cursor: updating ? "not-allowed" : "pointer",
            }}
          >
            {updating ? "Updating…" : "Update"}
          </button>
        </div>
      </div>
    </div>
  );
}
