
import { createContext, useEffect, useState } from "react";

import {
  loginUser,
  verifyOtp as verifyOtpApi,
  registerUser,
  getCurrentUser,
} from "../api/authApi";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(() =>
    localStorage.getItem("token")
  );

  const [loading, setLoading] = useState(true);

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setToken(null);
  };

  // Verify logged-in user when application loads
  useEffect(() => {
    const verifyUser = async () => {
      const savedToken = localStorage.getItem("token");

      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const data = await getCurrentUser();

        const currentUser =
          data.user ?? data.data?.user ?? data.data ?? data;

        setUser(currentUser);
        setToken(savedToken);

        localStorage.setItem(
          "user",
          JSON.stringify(currentUser)
        );
      } catch (error) {
        console.error("User verification failed:", error);
        logout();
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  // Login - Validate email and password, then send OTP
  const login = async (credentials) => {
    const data = await loginUser(credentials);

    // Do not store JWT here.
    // Backend sends OTP after successful credential validation.

    return data;
  };

  // Verify OTP - Receive JWT and user details
  const verifyLoginOtp = async (otpData) => {
    const data = await verifyOtpApi(otpData);

    const currentUser =
      data.user ?? data.data?.user;

    const authToken =
      data.token ?? data.data?.token;

    if (!currentUser || !authToken) {
      throw new Error("Invalid OTP verification response from server");
    }

    // Store user and JWT only after OTP verification
    setUser(currentUser);
    setToken(authToken);

    localStorage.setItem(
      "user",
      JSON.stringify(currentUser)
    );

    localStorage.setItem("token", authToken);

    return currentUser;
  };

  // Register
  const register = async (userData) => {
    return await registerUser(userData);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        verifyLoginOtp,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
