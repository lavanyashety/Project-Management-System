import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { dashboardStyles, getAdminPageMeta } from "./styles/dashboardStyles";

const nav = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/organizations", label: "Organizations" },
  { to: "/admin/managers", label: "Managers" },
  { to: "/admin/projects", label: "Projects" },
  { to: "/admin/system-analysis", label: "System analysis" },
];

const styles = dashboardStyles;

export default function AdminLayout() {
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const { title, subtitle } = getAdminPageMeta(location.pathname, user?.username);

  return (
    <div style={styles.page}>
      <aside style={styles.sidebar}>
        <div style={styles.profile}>
          <div style={styles.avatar}>
            {user?.avatarUrl || user?.avatar ? (
              <img
                src={user.avatarUrl || user.avatar}
                alt="Admin"
                style={styles.avatarImg}
              />
            ) : (
              <span style={{ fontSize: "24px" }}>🛡️</span>
            )}
          </div>
          <div>
            <div style={{ fontWeight: 700 }}>{user?.username || "Admin"}</div>
            <div style={{ fontSize: "12px", opacity: 0.85 }}>
              {user?.email || "Enterprise console"}
            </div>
          </div>
        </div>

        <nav aria-label="Admin sections" style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          {nav.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={Boolean(end)}
              style={({ isActive }) => ({
                ...styles.navItem,
                ...(isActive ? {} : styles.navMuted),
              })}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main style={styles.main}>
        <div style={styles.topbar}>
          <div>
            <h2 style={styles.title}>{title}</h2>
            <p style={styles.subtitle}>{subtitle}</p>
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
