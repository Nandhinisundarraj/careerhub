
import { NavLink } from "react-router-dom";

function EmployerSidebar() {
  return (
    <aside className="employer-sidebar">

      <div className="sidebar-logo">
        <h2>CareerHub</h2>
      </div>

      <p className="sidebar-label">EMPLOYER MENU</p>

      <nav className="sidebar-menu">

        <NavLink to="/employer" end className="sidebar-link">
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/employer/jobs" className="sidebar-link">
          <span>My Jobs</span>
        </NavLink>

        <NavLink to="/employer/post-job" className="sidebar-link">
          <span>Post a Job</span>
        </NavLink>

        <NavLink to="/employer/applicants" className="sidebar-link">
          <span>Applicants</span>
        </NavLink>

        <NavLink to="/employer/profile" className="sidebar-link">
          <span>Company Profile</span>
        </NavLink>

      </nav>
    </aside>
  );
}

export default EmployerSidebar;
