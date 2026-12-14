
import { useEffect, useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
  getEmployerJobs,
  updateJobStatus,
  deleteJob,
} from "../../api/employerApi";

import Toast from "../../components/common/Toast";
import "./Employer.css";

function EmployerJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState("");
  const [toastType, setToastType] = useState("success");

  const navigate = useNavigate();
  const location = useLocation();

  const closeToast = useCallback(() => {
    setToast("");
  }, []);

  const showToast = (message, type = "success") => {
    setToastType(type);
    setToast(message);
  };

  // Fetch employer jobs
  const fetchJobs = async () => {
    try {
      setLoading(true);

      const response = await getEmployerJobs();
      setJobs(response.data ?? []);
    } catch (err) {
      console.error("Fetch jobs error:", err);

      showToast(
        err.response?.data?.message || "Unable to load your jobs.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Display success message after creating or editing a job
  useEffect(() => {
    if (location.state?.successMessage) {
      showToast(location.state.successMessage);

      navigate(location.pathname, {
        replace: true,
        state: null,
      });
    }
  }, [location.state, location.pathname, navigate]);

  // Edit job
  const handleEdit = (job) => {
    navigate(`/employer/post-job?edit=${job.id}`, {
      state: { job },
    });
  };

  // Open or close a job
  const handleStatusChange = async (job) => {
    const newStatus = job.status === "OPEN" ? "CLOSED" : "OPEN";

    try {
      setActionLoading(job.id);

      await updateJobStatus(job.id, newStatus);

      setJobs((previousJobs) =>
        previousJobs.map((item) =>
          item.id === job.id
            ? { ...item, status: newStatus }
            : item
        )
      );

      showToast(
        newStatus === "OPEN"
          ? "Job reopened successfully!"
          : "Job closed successfully!"
      );
    } catch (err) {
      console.error("Update status error:", err);

      showToast(
        err.response?.data?.message || "Unable to update job status.",
        "error"
      );
    } finally {
      setActionLoading("");
    }
  };

  // Open custom delete confirmation
  const handleDeleteClick = (job) => {
    setDeleteTarget(job);
  };

  // Cancel deletion
  const handleCancelDelete = () => {
    if (actionLoading) return;
    setDeleteTarget(null);
  };

  // Confirm and delete job
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    const jobId = deleteTarget.id;

    try {
      setActionLoading(jobId);

      await deleteJob(jobId);

      setJobs((previousJobs) =>
        previousJobs.filter((job) => job.id !== jobId)
      );

      setDeleteTarget(null);
      showToast("Job deleted successfully!");
    } catch (err) {
      console.error("Delete job error:", err);

      showToast(
        err.response?.data?.message || "Unable to delete this job.",
        "error"
      );
    } finally {
      setActionLoading("");
    }
  };

  return (
    <div className="employer-jobs">
      <Toast
        message={toast}
        type={toastType}
        onClose={closeToast}
      />

      <div className="employer-jobs-header">
        <div>
          <h2>My Jobs</h2>
          <p>View and manage your job postings.</p>
        </div>

        <button
          className="post-job-button"
          onClick={() => navigate("/employer/post-job")}
        >
          + Post a Job
        </button>
      </div>

      {loading ? (
        <p>Loading jobs...</p>
      ) : jobs.length === 0 ? (
        <div className="empty-jobs">
          <h3>No Jobs Posted Yet</h3>
          <p>Create your first job posting to get started.</p>

          <button
            className="post-job-button"
            onClick={() => navigate("/employer/post-job")}
          >
            Post a Job
          </button>
        </div>
      ) : (
        <div className="employer-jobs-list">
          {jobs.map((job) => (
            <div className="employer-job-card" key={job.id}>
              <div className="employer-job-info">
                <div className="employer-job-title">
                  <h3>{job.title}</h3>

                  <span
                    className={`job-status ${
                      job.status === "OPEN" ? "open" : "closed"
                    }`}
                  >
                    {job.status}
                  </span>
                </div>

                <p>{job.location}</p>

                <p>
                  Job Type: {job.type?.replace("_", " ")}
                </p>

                <p>
                  Applicants: {job._count?.applications ?? 0}
                </p>

                <small>
                  Posted:{" "}
                  {job.createdAt
                    ? new Date(job.createdAt).toLocaleDateString()
                    : "N/A"}
                </small>
              </div>

              <div className="employer-job-actions">
                <button
                  className="edit-job-button"
                  disabled={actionLoading === job.id}
                  onClick={() => handleEdit(job)}
                >
                  Edit
                </button>

                <button
                  className="status-button"
                  disabled={actionLoading === job.id}
                  onClick={() => handleStatusChange(job)}
                >
                  {actionLoading === job.id
                    ? "Please wait..."
                    : job.status === "OPEN"
                    ? "Close Job"
                    : "Reopen Job"}
                </button>

                <button
                  className="delete-job-button"
                  disabled={actionLoading === job.id}
                  onClick={() => handleDeleteClick(job)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="delete-modal-overlay"
          onClick={handleCancelDelete}
        >
          <div
            className="delete-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="delete-modal-icon">
              <span>!</span>
            </div>

            <h3>Delete Job?</h3>

            <p>
              Are you sure you want to permanently delete
              <strong> "{deleteTarget.title}"</strong>?
            </p>

    

            <div className="delete-modal-actions">
              <button
                className="delete-cancel-button"
                onClick={handleCancelDelete}
                disabled={!!actionLoading}
              >
                Cancel
              </button>

              <button
                className="delete-confirm-button"
                onClick={handleConfirmDelete}
                disabled={!!actionLoading}
              >
                {actionLoading === deleteTarget.id
                  ? "Deleting..."
                  : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployerJobs;
