import { Routes, Route, Link, Navigate, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUser, logout, setInitialized } from "./slices/authSlice";
import Login from "./Login";
import Register from './Register';
import Dashboard from "./Dashboard";
import PrivateRoute from "./component/PrivateRoute";
import ProjectDetails from "./ProjectDetails";
import ManagerEditProject from "./ManagerEditProject";
import AdminLayout from "./AdminLayout";
import AdminDashboard from "./AdminDashboard";
import AdminSection from "./admin/AdminSection";
import AdminSystemAnalysis from "./admin/AdminSystemAnalysis";
import AdminEditOrganization from "./admin/AdminEditOrganization";
import AdminEditManager from "./admin/AdminEditManager";
import AdminEditProject from "./admin/AdminEditProject";
function App() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoggedIn, initialized } = useSelector((state) => state.auth);

  useEffect(() => {
    if (localStorage.getItem('token')) {
      dispatch(fetchUser());
    } else {
      dispatch(setInitialized());
    }
  }, [dispatch]);

  return (
    <>
      <nav>
        {initialized && !isLoggedIn && (
          <div className="flex items-center justify-center gap-6 py-4">
            <Link
              to="/login"
              className="text-indigo-700 font-semibold hover:underline"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="text-indigo-700 font-semibold hover:underline"
            >
              Register
            </Link>
          </div>
        )}
        {initialized && isLoggedIn && (
          <div className="flex items-center justify-end px-4 py-4">
            <button onClick={() => {
              dispatch(logout());
              navigate('/login', { replace: true });
            }}>Logout</button>
          </div>
        )}
        {/* <Link
              to="/admin"
              className="text-indigo-700 font-semibold hover:underline"
            >
              
            </Link> */}

      </nav>

      <Routes>
        <Route 
          path="/" 
          element={
            initialized ? (
              isLoggedIn ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
            ) : null
          } 
        />
        <Route path="/login" element={<Login />} />
        <Route path='/register' element={<Register/>}/>
        <Route path="/projects/:id" element={
          <PrivateRoute>
            <ProjectDetails />
          </PrivateRoute>
        } />
        <Route path="/projects/:id/edit" element={
          <PrivateRoute>
            <ManagerEditProject />
          </PrivateRoute>
        } />
        <Route
          path="/admin"
          element={
            <PrivateRoute>
              <AdminLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route
            path="organizations"
            element={<AdminSection title="Organizations" />}
          />
          <Route
            path="organizations/edit/:id"
            element={<AdminEditOrganization />}
          />
          <Route path="managers" element={<AdminSection title="Managers" />} />
          <Route
            path="managers/edit/:id"
            element={<AdminEditManager />}
          />
          <Route path="members" element={<Navigate to="/admin/managers" replace />} />
          <Route path="projects" element={<AdminSection title="Projects" />} />
          <Route
            path="projects/edit/:id"
            element={<AdminEditProject />}
          />
          <Route
            path="system-analysis"
            element={<AdminSystemAnalysis />}
          />
          <Route path="settings" element={<AdminSection title="Settings" />} />
        </Route>
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
      </Routes>
    </>
  );
}

export default App;
