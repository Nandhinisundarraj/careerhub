
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

function EmployerNavbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="employer-navbar">

      <div>
        <h3>Employer Dashboard</h3>
      </div>

      <div className="navbar-user">
        <div className="user-details">
          <span>{user?.name || user?.email || "Employer"}</span>
          <small>Employer</small>
        </div>

        <button
          className="employer-logout"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>

    </header>
  );
}

export default EmployerNavbar;
