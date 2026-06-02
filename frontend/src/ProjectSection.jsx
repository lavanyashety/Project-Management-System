import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addProject, removeProject } from "./slices/projectSlice";
import ConfirmationModal from "./component/ConfirmationModal";

export default function ProjectSection({ styles, projects }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [projectForm, setProjectForm] = useState({
    title: "",
    description: "",
    dueDate: ""
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const handleProjectChange = (e) => {
    setProjectForm({ ...projectForm, [e.target.name]: e.target.value });
  };

  const handleAddProject = (e) => {
    e.preventDefault();
    dispatch(
      addProject({
        name: projectForm.title,
        description: projectForm.description,
        dueDate: projectForm.dueDate
      })
    );
    setProjectForm({ title: "", description: "", dueDate: "" });
  };

  const handleDeleteProject = (id, projectName) => {
    setProjectToDelete(id);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = () => {
    dispatch(removeProject(projectToDelete));
    setShowDeleteModal(false);
    setProjectToDelete(null);
  };

  // Filter projects by search term
  const filteredProjects = projects.filter((project) =>
    (project.title || project.name)
      .toLowerCase()
      .includes(searchTerm.toLowerCase()) ||
    (project.description || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  // Paginate projects
  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedProjects = filteredProjects.slice(startIndex, endIndex);

  const paginationStyles = {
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

  return (
    <div style={styles.card}>
      <div style={styles.tableHeader}>
        <h3 style={{ margin: 0 }}>All Projects (Live)</h3>
        <input
          type="text"
          placeholder="Search projects..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          style={styles.search}
        />
      </div>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Project</th>
            <th style={styles.th}>Due Date</th>
            <th style={styles.th}>Progress</th>
            <th style={styles.th}>Open Tasks</th>
            <th style={styles.th}>Action</th>
          </tr>
        </thead>
        <tbody>
          {paginatedProjects.map((p) => (
            <tr key={p._id}>
              <td style={styles.td}>
                <button
                  type="button"
                  onClick={() => navigate(`/projects/${p._id}`)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#1d4ed8",
                    fontWeight: 600,
                    cursor: "pointer",
                    padding: 0
                  }}
                >
                  {p.title || p.name}
                </button>
                {p.description && (
                  <div style={{ fontSize: "12px", color: "#6b7280" }}>
                    {p.description}
                  </div>
                )}
              </td>
              <td style={styles.td}>
                {p.dueDate ? new Date(p.dueDate).toLocaleDateString() : "-"}
              </td>
              <td style={styles.td}>
                <div style={styles.progressTrack}>
                  <div
                    style={{
                      ...styles.progressFill,
                      width: `${p.progress || 0}%`
                    }}
                  />
                </div>
              </td>
              <td style={styles.td}>{p.tasks?.length || 0}</td>
              <td style={styles.td}>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    style={styles.button}
                    onClick={() => navigate(`/projects/${p._id}/edit`)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    style={{ ...styles.button, ...styles.dangerBtn }}
                    onClick={() => handleDeleteProject(p._id, p.title || p.name)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {paginatedProjects.length === 0 && (
        <div style={{ textAlign: "center", padding: "20px", color: "#94a3b8" }}>
          {filteredProjects.length === 0 ? "No projects available." : "No projects found matching your search."}
        </div>
      )}

      {totalPages > 1 && (
        <div style={paginationStyles.paginationContainer}>
          <button
            type="button"
            style={{
              ...paginationStyles.paginationButton,
              ...(currentPage === 1 ? { opacity: 0.5, cursor: "not-allowed" } : {})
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
                ...paginationStyles.paginationButton,
                ...(currentPage === page ? paginationStyles.paginationButtonActive : {})
              }}
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </button>
          ))}
          <button
            type="button"
            style={{
              ...paginationStyles.paginationButton,
              ...(currentPage === totalPages ? { opacity: 0.5, cursor: "not-allowed" } : {})
            }}
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
          >
            Next →
          </button>
          <span style={paginationStyles.paginationText}>
            Page {currentPage} of {totalPages}
          </span>
        </div>
      )}

      <form onSubmit={handleAddProject} style={styles.formRow}>
        <input
          type="text"
          name="title"
          placeholder="Project Title"
          value={projectForm.title}
          onChange={handleProjectChange}
          style={styles.input}
          required
        />
        <input
          type="text"
          name="description"
          placeholder="Project Description"
          value={projectForm.description}
          onChange={handleProjectChange}
          style={styles.input}
        />
        <input
          type="date"
          name="dueDate"
          value={projectForm.dueDate}
          onChange={handleProjectChange}
          style={styles.input}
          required
        />
        <button type="submit" style={styles.button}>
          Add Project
        </button>
      </form>

      <ConfirmationModal
        isOpen={showDeleteModal}
        title="localhost:5173 says"
        message="Do you really want to delete this project? All assigned tasks will also be deleted."
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setShowDeleteModal(false);
          setProjectToDelete(null);
        }}
        confirmText="OK"
        cancelText="Cancel"
      />
    </div>
  );
}
