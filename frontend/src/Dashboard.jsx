import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import ManagerDashboard from "./ManagerDashboard";
import MemberDashboard from "./MemberDashboard.jsx";

export default function Dashboard() {
  const user = useSelector((state) => state.auth.user);

  if (!user) return null;

  if (user.role === "admin")
    return <Navigate to="/admin" replace />;
  if (user.role === 'manager') return <ManagerDashboard />;
  if (user.role === 'member') return <MemberDashboard />;
}
