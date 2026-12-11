
import { useEffect, useState } from "react";

import EmployerStatsCard from "../../components/employer/EmployerStatsCard";
import {
  getEmployerJobs,
  getEmployerApplicants,
} from "../../api/employerApi";

import "./Employer.css";

function EmployerDashboard() {
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    totalApplicants: 0,
    closedJobs: 0,
  });

  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [jobsResponse, applicantsResponse] =
          await Promise.all([
            getEmployerJobs(),
            getEmployerApplicants(),
          ]);

        // Support both Axios responses and functions
        // that return response.data directly.
        const getList = (response) => {
          const payload = response?.data ?? response;

          if (Array.isArray(payload)) {
            return payload;
          }

          if (Array.isArray(payload?.data)) {
            return payload.data;
          }

          return [];
        };

        const jobsList = getList(jobsResponse);
        const applicantsList = getList(applicantsResponse);

        const totalJobs = jobsList.length;

        const activeJobs = jobsList.filter(
          (job) => job.status === "OPEN"
        ).length;

        const closedJobs = jobsList.filter(
          (job) => job.status === "CLOSED"
        ).length;

        const totalApplicants = jobsList.reduce(
          (total, job) =>
            total + (job._count?.applications ?? 0),
          0
        );

        setStats({
          totalJobs,
          activeJobs,
          totalApplicants,
          closedJobs,
        });

        // Latest five job postings
        const recentJobs = [...jobsList]
          .sort(
            (a, b) =>
              new Date(b.createdAt) - new Date(a.createdAt)
          )
          .slice(0, 5);

        // Latest five applicants
        const recentApplicants = [...applicantsList]
          .sort(
            (a, b) =>
              new Date(b.createdAt) - new Date(a.createdAt)
          )
          .slice(0, 5);

        setJobs(recentJobs);
        setApplicants(recentApplicants);
      } catch (err) {
        console.error("Dashboard error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load dashboard information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="employer-dashboard">

      {/* Dashboard Heading */}
      <div className="dashboard-heading">
        <h2>Dashboard Overview</h2>
        <p>Track your job postings and applicants.</p>
      </div>

      {loading ? (
        <p className="dashboard-loading">
          Loading dashboard...
        </p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : (
        <>
          {/* Statistics Cards */}
          <div className="employer-stats-grid">
            <EmployerStatsCard
              title="Total Jobs"
              value={stats.totalJobs}
            />

            <EmployerStatsCard
              title="Active Jobs"
              value={stats.activeJobs}
            />

            <EmployerStatsCard
              title="Total Applicants"
              value={stats.totalApplicants}
            />

            <EmployerStatsCard
              title="Closed Jobs"
              value={stats.closedJobs}
            />
          </div>

          {/* Recent Job Postings */}
          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <h3>Recent Job Postings</h3>
                <p>Your latest job opportunities</p>
              </div>
            </div>

            {jobs.length === 0 ? (
              <div className="dashboard-empty">
                No job postings available.
              </div>
            ) : (
              <div className="dashboard-table-wrapper">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>Job Title</th>
                      <th>Location</th>
                      <th>Job Type</th>
                      <th>Applicants</th>
                      <th>Status</th>
                      <th>Posted Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {jobs.map((job) => (
                      <tr key={job.id}>
                        <td className="job-title-cell">
                          {job.title}
                        </td>

                        <td>{job.location || "N/A"}</td>

                        <td>{job.type || "N/A"}</td>

                        <td>
                          {job._count?.applications ??
                            job.applications?.length ??
                            0}
                        </td>

                        <td>
                          <span
                            className={`dashboard-status ${
                              job.status === "OPEN"
                                ? "status-open"
                                : "status-closed"
                            }`}
                          >
                            {job.status}
                          </span>
                        </td>

                        <td>{formatDate(job.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Recent Applicants */}
          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <h3>Recent Applicants</h3>
                <p>Latest candidates who applied for your jobs</p>
              </div>
            </div>

            {applicants.length === 0 ? (
              <div className="dashboard-empty">
                No applicants available yet.
              </div>
            ) : (
              <div className="dashboard-table-wrapper">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Email</th>
                      <th>Applied Job</th>
                      <th>Application Status</th>
                      <th>Applied Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {applicants.map((applicant) => (
                      <tr key={applicant.id}>
                        <td className="job-title-cell">
                          {applicant.candidate?.name || "N/A"}
                        </td>

                        <td>
                          {applicant.candidate?.email || "N/A"}
                        </td>

                        <td>
                          {applicant.job?.title || "N/A"}
                        </td>

                        <td>
                          <span className="dashboard-status status-application">
                            {applicant.status || "PENDING"}
                          </span>
                        </td>

                        <td>
                          {formatDate(applicant.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default EmployerDashboard;
