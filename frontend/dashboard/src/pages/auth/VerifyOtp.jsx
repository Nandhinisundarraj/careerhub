
import { useState, useContext } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();

  const { verifyLoginOtp } = useContext(AuthContext);

  const email = location.state?.email || "";

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const loggedInUser = await verifyLoginOtp({
        email,
        otp,
      });

      if (loggedInUser.role === "CANDIDATE") {
        navigate("/candidate");
      } else if (loggedInUser.role === "EMPLOYER") {
        navigate("/employer");
      } else if (loggedInUser.role === "ADMIN") {
        navigate("/admin");
      } else {
        setError("User role is not recognized.");
      }
    } catch (err) {
      console.error("OTP verification error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Invalid OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Prevent opening OTP page directly without login
  if (!email) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h2>Login Required</h2>
          <p>Please login first to receive your verification code.</p>
          <Link to="/login">Go to Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/login" className="back-home">
          ← Back to Login
        </Link>

        <h2>Verify Your Email</h2>

        <p>
          We sent a verification code to:
          <br />
          <strong>{email}</strong>
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Enter 6-digit OTP"
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            maxLength={6}
            inputMode="numeric"
            autoComplete="one-time-code"
            required
          />

          {error && (
            <p className="error-message">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || otp.length !== 6}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default VerifyOtp;
