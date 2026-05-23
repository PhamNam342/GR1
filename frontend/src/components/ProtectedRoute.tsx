import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

type Props = {
  children: React.ReactNode;
  allowedRoles?: string[];
};
const ProtectedRoute = ({ children, allowedRoles }: Props) => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("AuthContext is not provided");
  }
  const { user } = context;
  if (!user) {
    return <Navigate to="/" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role_id.toString())) {
    return <Navigate to="/home" replace />;
  }

  return children;
};

export default ProtectedRoute;