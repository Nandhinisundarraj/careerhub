
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import {
  FileText,
  Bookmark,
  Star,
  Search,
  MapPin,
  Briefcase,
  ArrowRight,
} from "lucide-react";

import "./Dashboard.css";

function Dashboard() {
  const [stats, setStats] = useState({
    totalApplications: 0,
    savedJobs: 0,
    shortlisted: 0,
  });

  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [applicationsResponse, savedResponse] =
          await Promise.all([
            api.get("/applications/my"),
            api.get("/saved-jobs"),
          ]);

        const applications =
          applicationsResponse.data.applications ||
          applicationsResponse.data.data ||
          [];

        const savedJobs =
          savedResponse.data.savedJobs ||
          savedResponse.data.data ||
          [];

        setStats({
          totalApplications: applications.length,
          savedJobs: savedJobs.length,
          shortlisted: applications.filter(
            (application) =>
              application.status?.toUpperCase() === "SHORTLISTED"
          ).length,
        });

        setRecentApplications(applications.slice(0, 5));
      } catch (error) {
        console.error("Dashboard loading error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const statCards = [
    {
      title: "Total Applications",
      value: stats.totalApplications,
      icon: <FileText />,
      color: "blue",
      description: "Jobs you have applied for",
    },
    {
      title: "Saved Jobs",
      value: stats.savedJobs,
      icon: <Bookmark />,
      color: "purple",
      description: "Jobs saved for later",
    },
    {
      title: "Shortlisted",
      value: stats.shortlisted,
      icon: <Star />,
      color: "orange",
      description: "Applications shortlisted",
    },
  ];

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>;
  }

  return (
    <div className="candidate-dashboard">
      <div className="dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Track your job search and application progress.</p>
        </div>

        <Link to="/candidate/jobs" className="find-jobs-btn">
          <Search size={17} />
          Find Jobs
        </Link>
      </div>

      {/* Statistics */}
      <div className="dashboard-stats">
        {statCards.map((card) => (
          <div className="stat-card" key={card.title}>
            <div className={`stat-icon ${card.color}`}>
              {card.icon}
            </div>

            <div className="stat-info">
              <p>{card.title}</p>
              <h2>{card.value}</h2>
              <span>{card.description}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Applications */}
      <div className="recent-applications">
        <div className="section-heading">
          <div>
            <h2>Recent Applications</h2>
            <p>Keep track of your latest job applications.</p>
          </div>

          <Link to="/candidate/applications">
            View All <ArrowRight size={16} />
          </Link>
        </div>

        {recentApplications.length === 0 ? (
          <div className="empty-applications">
            <Briefcase size={35} />
            <h3>No applications yet</h3>
            <p>Start exploring jobs and apply for opportunities.</p>

            <Link to="/candidate/jobs" className="find-jobs-btn">
              Explore Jobs
            </Link>
          </div>
        ) : (
          <div className="application-list">
            {recentApplications.map((application) => {
              const job = application.job || {};

              return (
                <div
                  className="application-item"
                  key={application.id}
                >
                  <div className="application-company-icon">
                    <Briefcase size={22} />
                  </div>

                  <div className="application-details">
                    <h3>{job.title || "Job Position"}</h3>
                    <p>
                      {job.company?.name ||
                        job.employer?.companyName ||
                        "Company"}
                    </p>

                    <span>
                      <MapPin size={14} />
                      {job.location || "Location not specified"}
                    </span>
                  </div>

                  <span
                    className={`application-status ${
                      application.status?.toLowerCase() || "pending"
                    }`}
                  >
                    {application.status || "PENDING"}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
