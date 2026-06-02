import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getAdminOverview } from "../api/dashboardApi";
import { updateOrganization } from "../api/organizationApi";
import { dashboardStyles } from "../styles/dashboardStyles";

const styles = dashboardStyles;

export default function AdminEditOrganization() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [organization, setOrganization] = useState(null);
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
        const res = await getAdminOverview();
        const org = res.data.organizations.find((o) => String(o.id) === String(id));
        if (!org) {
          setError("Organization not found");
        } else if (!cancelled) {
          setOrganization(org);
          setFormData({ name: org.name || "" });
        }
      } catch (e) {
        if (!cancelled) {
          setError(
            e.response?.data?.error ||
              e.message ||
              "Could not load organization."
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
      await updateOrganization(id, formData);
      alert("Organization updated successfully");
      navigate("/admin/organizations");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update organization");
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

  if (!organization) {
    return (
      <div style={styles.card}>
        {error && <p style={styles.error}>{error}</p>}
        {!error && <p style={styles.muted}>Organization not found.</p>}
        <button
          type="button"
          onClick={() => navigate("/admin/organizations")}
          style={{ ...styles.button, ...styles.secondaryBtn, marginTop: "12px" }}
        >
          Back to organizations
        </button>
      </div>
    );
  }

  return (
    <div style={styles.card}>
      {error && <p style={{ ...styles.error, marginBottom: "12px" }}>{error}</p>}
      <div style={{ display: "grid", gap: "16px", maxWidth: "480px" }}>
        <div>
          <label style={styles.label}>Organization name</label>
          <input
            type="text"
            value={formData.name || ""}
            onChange={(e) => handleInputChange("name", e.target.value)}
            style={styles.input}
          />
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
            {organization?.managerName}
          </div>
        </div>
        <div>
          <label style={styles.label}>Members</label>
          <div
            style={{
              ...styles.input,
              background: "#f8fafc",
              color: "#64748b",
            }}
          >
            {organization?.memberCount}
          </div>
        </div>
        <div>
          <label style={styles.label}>Projects</label>
          <div
            style={{
              ...styles.input,
              background: "#f8fafc",
              color: "#64748b",
            }}
          >
            {organization?.projectCount}
          </div>
        </div>
        <div style={{ display: "flex", gap: "10px", paddingTop: "8px" }}>
          <button
            type="button"
            onClick={() => navigate("/admin/organizations")}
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
