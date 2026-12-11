
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getEmployerApplicants } from "../../api/employerApi";
import Toast from "../../components/common/Toast";
import "./Employer.css";

function Applicants() {
  const navigate = useNavigate();

  const [applicants, setApplicants] = useState([]);
  const [search, setSearch] = useState("");
  const [jobFilter, setJobFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortOrder, setSortOrder] = useState("NEWEST");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const fetchApplicants = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getEmployerApplicants();
        setApplicants(response.data || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load applicants."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplicants();
  }, []);

  const closeToast = () => setToast("");

  // Get unique jobs for the dropdown
  const jobs = useMemo(() => {
    const uniqueJobs = new Map();

    applicants.forEach((application) => {
      if (application.job) {
        uniqueJobs.set(application.job.id, application.job.title);
      }
    });

    return Array.from(uniqueJobs, ([id, title]) => ({ id, title }));
  }, [applicants]);

  // Filter and sort applicants
  const filteredApplicants = useMemo(() => {
    let result = [...applicants];

    if (search.trim()) {
      const searchValue = search.toLowerCase();

      result = result.filter(
        (application) =>
          application.candidate?.name?.toLowerCase().includes(searchValue) ||
          application.candidate?.email?.toLowerCase().includes(searchValue)
      );
    }

    if (jobFilter !== "ALL") {
      result = result.filter(
        (application) => application.jobId === jobFilter
      );
    }

    if (statusFilter !== "ALL") {
      result = result.filter(
        (application) => application.status === statusFilter
      );
    }

    result.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();

      return sortOrder === "NEWEST"
        ? dateB - dateA
        : dateA - dateB;
    });

    return result;
  }, [applicants, search, jobFilter, statusFilter, sortOrder]);

  const totalApplicants = applicants.length;
  const appliedCount = applicants.filter(
    (item) => item.status === "APPLIED"
  ).length;
  const shortlistedCount = applicants.filter(
    (item) => item.status === "SHORTLISTED"
  ).length;
  const rejectedCount = applicants.filter(
    (item) => item.status === "REJECTED"
  ).length;

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="employer-page">
      {toast && (
        <Toast
          message={toast}
          type="success"
          onClose={closeToast}
        />
      )}

      <div className="employer-page-header">
        <div>
          <h2>Applicants</h2>
          <p>View and manage candidates who applied for your jobs.</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="applicant-summary">
        <div className="applicant-summary-card">
          <span>Total Applicants</span>
          <h3>{totalApplicants}</h3>
        </div>

        <div className="applicant-summary-card">
          <span>Applied</span>
          <h3>{appliedCount}</h3>
        </div>

        <div className="applicant-summary-card">
          <span>Shortlisted</span>
          <h3>{shortlistedCount}</h3>
        </div>

        <div className="applicant-summary-card">
          <span>Rejected</span>
          <h3>{rejectedCount}</h3>
        </div>
      </div>

      {/* Filters */}
      <div className="applicant-filters">
        <input
          type="text"
          placeholder="Search candidate name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={jobFilter}
          onChange={(e) => setJobFilter(e.target.value)}
        >
          <option value="ALL">All Jobs</option>
          {jobs.map((job) => (
            <option key={job.id} value={job.id}>
              {job.title}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Statuses</option>
          <option value="APPLIED">Applied</option>
          <option value="SHORTLISTED">Shortlisted</option>
          <option value="REJECTED">Rejected</option>
        </select>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        >
          <option value="NEWEST">Newest First</option>
          <option value="OLDEST">Oldest First</option>
        </select>
      </div>

      {/* Applicants Table */}
      <div className="applicant-table-container">
        {loading ? (
          <p className="applicant-message">Loading applicants...</p>
        ) : error ? (
          <p className="applicant-error">{error}</p>
        ) : filteredApplicants.length === 0 ? (
          <p className="applicant-message">
            No applicants found.
          </p>
        ) : (
          <table className="applicant-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Email</th>
                <th>Job Title</th>
                <th>Applied Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredApplicants.map((application) => (
                <tr key={application.id}>
                  <td className="applicant-name">
                    {application.candidate?.name || "N/A"}
                  </td>

                  <td>{application.candidate?.email || "N/A"}</td>

                  <td>{application.job?.title || "N/A"}</td>

                  <td>{formatDate(application.createdAt)}</td>

                  <td>
                    <span
                      className={`applicant-status ${application.status.toLowerCase()}`}
                    >
                      {application.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="view-applicant-button"
                      onClick={() =>
                        navigate(`/employer/applicants/${application.id}`)
                      }
                    >
                      View Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!loading && !error && (
        <p className="applicant-result-count">
          Showing {filteredApplicants.length} of {totalApplicants} applicants
        </p>
      )}
    </div>
  );
}

export default Applicants;
