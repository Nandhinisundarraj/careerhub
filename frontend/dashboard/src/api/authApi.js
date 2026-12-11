
import api from "./axios";

// Login - Send OTP to registered email
export const loginUser = async (userData) => {
  const response = await api.post("/auth/login", userData);
  return response.data;
};

// Verify OTP - Receive JWT token
export const verifyOtp = async (otpData) => {
  const response = await api.post("/auth/verify-otp", otpData);
  return response.data;
};

// Register
export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

// Get current logged-in user
export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};
