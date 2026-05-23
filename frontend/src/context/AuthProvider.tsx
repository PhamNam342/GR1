import { useState} from "react";
import { jwtDecode } from "jwt-decode";
import { AuthContext, type User } from "./AuthContext";

type JwtPayload = User & { exp?: number };

function decodeValidUser(token: string): User | null {
  try {
    const decoded = jwtDecode<JwtPayload>(token);
    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      localStorage.removeItem("token");
      return null;
    }
    if (!decoded.id || !decoded.role_id) {
      return null;
    }
    return { id: decoded.id, role_id: decoded.role_id, name: decoded.name };
  } catch {
    localStorage.removeItem("token");
    return null;
  }
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const getUserFromToken = (): User | null => {
    const token = localStorage.getItem("token");
    if (!token) return null;
    return decodeValidUser(token);
  };

  const [user, setUser] = useState<User | null>(getUserFromToken); // Khởi tạo user từ token nếu có

  const login = (token: string) => {
    localStorage.setItem("token", token);
    const decoded = decodeValidUser(token);
    setUser(decoded);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null); 
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};