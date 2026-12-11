
import { Bell, UserRound, LogOut } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

function DashboardNavbar() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="dashboard-navbar">
      <div>
        <h3>Welcome, {user?.name || "Candidate"}!</h3>
        <p>Here's what's happening with your account today.</p>
      </div>

      <div className="navbar-actions">
        {/* <button className="notification-button" aria-label="Notifications">
          <Bell size={20} />
        </button> */}

        <div className="navbar-user">
          <div className="user-avatar">
            <UserRound size={20} />
          </div>

          <div className="user-details">
            <span>{user?.name || "User"}</span>
            <small>{user?.role || "Candidate"}</small>
          </div>
        </div>

        <button
          className="logout-button"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
        >
          <LogOut size={19} />
        </button>
      </div>
    </header>
  );
}

export default DashboardNavbar;
