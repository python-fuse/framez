import { auth } from "@/lib/auth";
import { createContext } from "react";

interface AuthContextType {
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginwithGithub: () => Promise<void>;
  logout: () => void;
  register: (
    email: string,
    password: string,
    userName?: string
  ) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const login = async (email: string, password: string) => {
    try {
      const data = await auth.login(email, password);
      console.log("Login successful:", data);
    } catch (error) {
      console.error("Error during login:", error);
    }
  };

  const loginwithGithub = async () => {
    try {
      const data = await auth.loginWithGithub();
      console.log("GitHub Login successful:", data);
    } catch (error) {
      console.error("Error during GitHub login:", error);
    }
  };

  const logout = () => {
    auth.logout();
  };

  const register = async (
    email: string,
    password: string,
    userName?: string
  ) => {
    try {
      const data = await auth.register(email, password, userName);
      console.log("Registration successful:", data);
    } catch (error) {
      console.error("Error during registration:", error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: false,
        login,
        loginwithGithub,
        logout,
        register,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
