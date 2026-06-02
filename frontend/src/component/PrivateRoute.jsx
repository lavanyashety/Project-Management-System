import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

export default function PrivateRoute({ children }) {
  const { isLoggedIn, loading, initialized } = useSelector((state) => state.auth);

  // On logout, redirect immediately instead of waiting for pending loaders.
  if (initialized && !isLoggedIn) return <Navigate to="/login" replace />;
  if (!initialized || loading) return <p>Loading...</p>;

  return children;
}
