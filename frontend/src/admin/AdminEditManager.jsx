import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { listAllUsers, updateUser } from "../api/userApi";
import { dashboardStyles } from "../styles/dashboardStyles";

const styles = dashboardStyles;

export default function AdminEditManager() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [manager, setManager] = useState(null);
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
        const res = await listAllUsers();
        const user = res.data.find((u) => u._id === id);
        if (!user) {
          setError("Manager not found");
        } else if (!cancelled) {
          setManager(user);
          setFormData({
            username: user.username || "",
            email: user.email || "",
          });
        }
      } catch (e) {
        if (!cancelled) {
          setError(
            e.response?.data?.error || e.message || "Could not load manager."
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
      await updateUser(id, formData);
      alert("Manager updated successfully");
      navigate("/admin/managers");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update manager");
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

  if (!manager) {
    return (
      <div style={styles.card}>
        {error && <p style={styles.error}>{error}</p>}
        {!error && <p style={styles.muted}>Manager not found.</p>}
        <button
          type="button"
          onClick={() => navigate("/admin/managers")}
          style={{ ...styles.button, ...styles.secondaryBtn, marginTop: "12px" }}
        >
          Back to managers
        </button>
      </div>
    );
  }

  return (
    <div style={styles.card}>
      {error && <p style={{ ...styles.error, marginBottom: "12px" }}>{error}</p>}
      <div style={{ display: "grid", gap: "16px", maxWidth: "480px" }}>
        <div>
          <label style={styles.label}>Username</label>
          <input
            type="text"
            value={formData.username || ""}
            onChange={(e) => handleInputChange("username", e.target.value)}
            style={styles.input}
          />
        </div>
        <div>
          <label style={styles.label}>Email</label>
          <input
            type="email"
            value={formData.email || ""}
            onChange={(e) => handleInputChange("email", e.target.value)}
            style={styles.input}
          />
        </div>
        <div style={{ display: "flex", gap: "10px", paddingTop: "8px" }}>
          <button
            type="button"
            onClick={() => navigate("/admin/managers")}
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
