
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  FileText,
  Bookmark,
  UserRound,
  BriefcaseBusiness,
} from "lucide-react";

const menuItems = [
  {
    name: "Dashboard",
    path: "/candidate",
    icon: LayoutDashboard,
  },
  {
    name: "Find Jobs",
    path: "/candidate/jobs",
    icon: Search,
  },
  {
    name: "My Applications",
    path: "/candidate/applications",
    icon: FileText,
  },
  {
    name: "Saved Jobs",
    path: "/candidate/saved-jobs",
    icon: Bookmark,
  },
  {
    name: "Profile",
    path: "/candidate/profile",
    icon: UserRound,
  },
];

function CandidateSidebar() {
  return (
    <aside className="candidate-sidebar">
      <div className="sidebar-logo">
        <BriefcaseBusiness size={27} />
        <h2>CareerHub</h2>
      </div>

      <p className="sidebar-label">CANDIDATE MENU</p>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === "/candidate"}
              className={({ isActive }) =>
                isActive ? "sidebar-link active" : "sidebar-link"
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

export default CandidateSidebar;
