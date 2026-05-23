import { createContext } from "react";

export interface User { // Cấu trúc của user có thể thay đổi tùy theo token bạn nhận được
  id: number;
  role_id: number;
  name: string;
}
export interface AuthContextType {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  login: (token: string) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined); // Khởi tạo context với kiểu dữ liệu AuthContextType hoặc undefined nếu chưa được cung cấp