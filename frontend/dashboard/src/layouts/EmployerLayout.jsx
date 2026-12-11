
import { Outlet } from "react-router-dom";

import EmployerSidebar from "../components/employer/EmployerSidebar";
import EmployerNavbar from "../components/employer/EmployerNavbar";

function EmployerLayout() {
  return (
    <div className="candidate-layout">
      <EmployerSidebar />

      <div className="candidate-main">
        <EmployerNavbar />

        <main className="candidate-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default EmployerLayout;
