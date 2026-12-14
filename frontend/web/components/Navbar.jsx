
import Link from "next/link";
import "./Navbar.css";

function Navbar() {
  return (
    <header className="public-navbar">
      <div className="navbar-container">
        <Link href="/" className="navbar-logo">
          <span className="logo-icon">C</span>
          CareerHub
        </Link>

        <nav className="navbar-links">
          <Link href="/">Home</Link>
          <Link href="/jobs">Find Jobs</Link>
        </nav>

        <div className="navbar-actions">
          <Link href="https://careerhub-chi-seven.vercel.app/login" className="login-btn">
            Login
          </Link>

          <Link href="https://careerhub-chi-seven.vercel.app/register" className="signup-btn">
            Sign Up
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
