import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { updateProject } from "./api/projectApi";
import { fetchProjects } from "./slices/projectSlice";

export default function ManagerEditProject() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const projects = useSelector((state) => state.projects?.data) || [];
  
  const [project, setProject] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    dueDate: ""
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    
    if (projects.length === 0) {
      dispatch(fetchProjects()).then(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    } else {
      const proj = projects.find(p => p._id === id);
      if (!proj) {
        setError("Project not found");
      } else if (!cancelled) {
        setProject(proj);
        setFormData({
          title: proj.title || proj.name || "",
          description: proj.description || "",
          dueDate: proj.dueDate ? proj.dueDate.split('T')[0] : ""
        });
      }
      setLoading(false);
    }
    
    return () => {
      cancelled = true;
    };
  }, [id, projects, dispatch]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setError(null);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      setError("Project title is required");
      return;
    }

    setUpdating(true);
    setError(null);
    
    try {
      await updateProject(id, {
        title: formData.title,
        description: formData.description,
        dueDate: formData.dueDate
      });
      
      setSuccessMessage("Project updated successfully");
      setTimeout(() => {
        navigate("/dashboard", { state: { section: "projects" } });
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Failed to update project");
    } finally {
      setUpdating(false);
    }
  };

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
    main: {
      flex: 1,
      padding: "28px 32px 40px",
      boxSizing: "border-box",
      maxWidth: "900px",
      margin: "0 auto",
      width: "100%"
    },
    title: {
      fontSize: "28px",
      fontWeight: 700,
      margin: 0,
      marginBottom: "6px",
      letterSpacing: "0.3px"
    },
    subtitle: {
      margin: 0,
      color: "#6b7280",
      marginBottom: "24px"
    },
    card: {
      background:
        "linear-gradient(180deg, rgba(255,255,255,0.95), rgba(248,250,252,0.8))",
      border: "1px solid rgba(148, 163, 184, 0.35)",
      borderRadius: "18px",
      padding: "24px 28px",
      boxShadow: "0 24px 50px rgba(15, 23, 42, 0.18)"
    },
    form: {
      display: "grid",
      gap: "18px"
    },
    formGroup: {
      display: "grid",
      gap: "6px"
    },
    label: {
      fontSize: "13px",
      fontWeight: 600,
      color: "#1f2937"
    },
    input: {
      border: "1px solid rgba(148, 163, 184, 0.4)",
      borderRadius: "10px",
      padding: "10px 12px",
      fontSize: "13px",
      fontFamily: "inherit",
      background: "#f8fafc",
      color: "#1f2937",
      outline: "none",
      transition: "all 0.2s"
    },
    inputFocus: {
      borderColor: "rgba(37, 99, 235, 0.6)",
      background: "#ffffff",
      boxShadow: "0 0 0 3px rgba(37, 99, 235, 0.1)"
    },
    textarea: {
      border: "1px solid rgba(148, 163, 184, 0.4)",
      borderRadius: "10px",
      padding: "10px 12px",
      fontSize: "13px",
      fontFamily: "inherit",
      background: "#f8fafc",
      color: "#1f2937",
      outline: "none",
      minHeight: "100px",
      resize: "vertical",
      transition: "all 0.2s"
    },
    textareaFocus: {
      borderColor: "rgba(37, 99, 235, 0.6)",
      background: "#ffffff",
      boxShadow: "0 0 0 3px rgba(37, 99, 235, 0.1)"
    },
    divider: {
      borderTop: "1px solid rgba(148, 163, 184, 0.25)",
      margin: "16px 0"
    },
    buttonGroup: {
      display: "flex",
      gap: "12px",
      justifyContent: "flex-start",
      marginTop: "8px"
    },
    button: {
      border: "none",
      borderRadius: "10px",
      padding: "10px 16px",
      fontSize: "13px",
      fontWeight: 600,
      cursor: "pointer",
      transition: "all 0.2s"
    },
    primaryButton: {
      background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
      color: "#f8fafc",
      boxShadow: "0 8px 16px rgba(37, 99, 235, 0.3)"
    },
    primaryButtonHover: {
      transform: "translateY(-2px)",
      boxShadow: "0 12px 20px rgba(37, 99, 235, 0.4)"
    },
    primaryButtonDisabled: {
      background: "#cbd5e1",
      cursor: "not-allowed",
      transform: "none"
    },
    secondaryButton: {
      background: "rgba(148, 163, 184, 0.15)",
      color: "#475569",
      border: "1px solid rgba(148, 163, 184, 0.35)"
    },
    secondaryButtonHover: {
      background: "rgba(148, 163, 184, 0.25)"
    },
    messageSuccess: {
      background: "rgba(16, 185, 129, 0.1)",
      color: "#059669",
      border: "1px solid rgba(16, 185, 129, 0.3)",
      borderRadius: "10px",
      padding: "12px",
      fontSize: "13px",
      marginBottom: "16px"
    },
    messageError: {
      background: "rgba(239, 68, 68, 0.1)",
      color: "#dc2626",
      border: "1px solid rgba(239, 68, 68, 0.3)",
      borderRadius: "10px",
      padding: "12px",
      fontSize: "13px",
      marginBottom: "16px"
    },
    backButton: {
      display: "inline-flex",
      alignItems: "center",
      gap: "6px",
      color: "#1d4ed8",
      textDecoration: "none",
      fontSize: "13px",
      fontWeight: 600,
      marginBottom: "20px",
      cursor: "pointer",
      background: "none",
      border: "none",
      padding: 0
    },
    loadingText: {
      fontSize: "14px",
      color: "#6b7280"
    }
  };

  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.main}>
          <button style={styles.backButton} onClick={() => navigate("/dashboard")}>
            ← Back to Dashboard
          </button>
          <div style={styles.loadingText}>Loading project...</div>
        </div>
      </div>
    );
  }

  if (error && !project) {
    return (
      <div style={styles.page}>
        <div style={styles.main}>
          <button style={styles.backButton} onClick={() => navigate("/dashboard")}>
            ← Back to Dashboard
          </button>
          <div style={styles.messageError}>{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.main}>
        <button style={styles.backButton} onClick={() => navigate("/dashboard", { state: { section: "projects" } })}>
          ← Back to Projects
        </button>
        
        <h1 style={styles.title}>Edit Project</h1>
        <p style={styles.subtitle}>Update project details</p>

        <div style={styles.card}>
          {successMessage && (
            <div style={styles.messageSuccess}>{successMessage}</div>
          )}
          {error && (
            <div style={styles.messageError}>{error}</div>
          )}

          <form onSubmit={handleUpdate} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Project Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                style={styles.input}
                placeholder="Enter project title"
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                style={styles.textarea}
                placeholder="Enter project description"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Due Date</label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => handleInputChange("dueDate", e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.divider} />

            <div style={styles.buttonGroup}>
              <button
                type="submit"
                disabled={updating}
                style={{
                  ...styles.button,
                  ...styles.primaryButton,
                  ...(updating ? styles.primaryButtonDisabled : {})
                }}
              >
                {updating ? "Updating..." : "Update Project"}
              </button>
              <button
                type="button"
                onClick={() => navigate("/dashboard", { state: { section: "projects" } })}
                disabled={updating}
                style={{
                  ...styles.button,
                  ...styles.secondaryButton
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
