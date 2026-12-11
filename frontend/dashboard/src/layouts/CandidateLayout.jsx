
import { Outlet } from "react-router-dom";

import CandidateSidebar from "../components/candidate/CandidateSidebar";
import DashboardNavbar from "../components/common/DashboardNavbar";

function CandidateLayout() {
  return (
    <div className="candidate-layout">
      <CandidateSidebar />

      <div className="candidate-main">
        <DashboardNavbar />

        <main className="candidate-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default CandidateLayout;
