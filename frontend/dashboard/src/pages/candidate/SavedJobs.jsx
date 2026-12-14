
import { useEffect, useState } from "react";
import {
  Bookmark,
  BriefcaseBusiness,
  MapPin,
  IndianRupee,
  CalendarDays,
  Building2,
  LoaderCircle,
  X,
  Eye,
} from "lucide-react";

import api from "../../api/axios";
import ApplyJob from "./ApplyJob";
import "./SavedJobs.css";

function SavedJobs() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [viewJob, setViewJob] = useState(null);
  const [removingJobIds, setRemovingJobIds] = useState([]);

  useEffect(() => {
    let ignore = false;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [savedResponse, appliedResponse] = await Promise.all([
          api.get("/saved-jobs"),
          api.get("/applications/my"),
        ]);

        if (ignore) return;

        const savedList = savedResponse.data.data || [];
        const applicationList = appliedResponse.data.data || [];

        setSavedJobs(savedList);

        setAppliedJobs(
          applicationList.map((application) =>
            String(application.jobId)
          )
        );
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Unable to load saved jobs."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      ignore = true;
    };
  }, []);

  const formatSalary = (min, max) => {
    if (min == null && max == null) {
      return "Salary not specified";
    }

    const formatAmount = (amount) =>
      `₹${Number(amount).toLocaleString("en-IN")}`;

    if (min != null && max != null) {
      return `${formatAmount(min)} - ${formatAmount(max)}`;
    }

    if (min != null) return `From ${formatAmount(min)}`;

    return `Up to ${formatAmount(max)}`;
  };

  const formatJobType = (type) => {
    const labels = {
      FULL_TIME: "Full Time",
      PART_TIME: "Part Time",
      INTERNSHIP: "Internship",
      REMOTE: "Remote",
    };

    return labels[type] || type;
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleRemoveSavedJob = async (jobId) => {
    const id = String(jobId);

    if (removingJobIds.includes(id)) return;

    try {
      setRemovingJobIds((previous) => [...previous, id]);
      setMessage("");

      await api.delete(`/saved-jobs/${jobId}`);

      setSavedJobs((previous) =>
        previous.filter(
          (item) => String(item.jobId || item.job?.id) !== id
        )
      );

      setMessage("Job removed from saved jobs.");
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          "Unable to remove saved job."
      );
    } finally {
      setRemovingJobIds((previous) =>
        previous.filter((item) => item !== id)
      );
    }
  };

  const handleApply = (job) => {
    setMessage("");
    setSelectedJob(job);
  };

  const handleApplySuccess = (successMessage) => {
    if (selectedJob) {
      const jobId = String(selectedJob.id);

      setAppliedJobs((previous) =>
        previous.includes(jobId)
          ? previous
          : [...previous, jobId]
      );
    }

    setMessage(successMessage);
    setSelectedJob(null);
  };

  return (
    <div className="candidate-dashboard saved-jobs-page">
      <div className="dashboard-heading">
        <h2>Saved Jobs</h2>
        <p>Keep track of job opportunities you are interested in.</p>
      </div>

      {message && (
        <div className="saved-jobs-message" role="status">
          {message}
          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Close message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {loading && (
        <div className="saved-jobs-loading">
          <LoaderCircle size={28} className="loading-spinner" />
          <p>Loading saved jobs...</p>
        </div>
      )}

      {!loading && error && (
        <div className="dashboard-error">{error}</div>
      )}

      {!loading && !error && savedJobs.length === 0 && (
        <div className="empty-applications">
          <Bookmark size={35} />
          <h4>No saved jobs yet</h4>
          <p>Jobs you save from Find Jobs will appear here.</p>
        </div>
      )}

      {!loading && !error && savedJobs.length > 0 && (
        <div className="saved-jobs-list">
          {savedJobs.map((item) => {
            const job = item.job ?? item;
            const jobId = String(item.jobId || job.id);

            const isApplied = appliedJobs.includes(jobId);
            const isRemoving = removingJobIds.includes(jobId);

            return (
              <article className="saved-job-card" key={item.id}>
                <div className="saved-job-header">
                  <div className="saved-job-company-icon">
                    <Building2 size={25} />
                  </div>

                  <div className="saved-job-title">
                    <h3>{job.title || "Job Title"}</h3>
                    <p>{job.company?.name || "Company"}</p>
                  </div>

                  <button
                    type="button"
                    className="remove-saved-btn"
                    onClick={() => handleRemoveSavedJob(jobId)}
                    disabled={isRemoving}
                    title="Remove saved job"
                    aria-label="Remove saved job"
                  >
                    {isRemoving ? (
                      <LoaderCircle
                        size={19}
                        className="loading-spinner"
                      />
                    ) : (
                      <Bookmark size={20} fill="currentColor" />
                    )}
                  </button>
                </div>

                <div className="saved-job-details">
                  <span>
                    <MapPin size={16} />
                    {job.location || "Location not specified"}
                  </span>

                  <span>
                    <BriefcaseBusiness size={16} />
                    {formatJobType(job.type)}
                  </span>

                  <span>
                    <IndianRupee size={16} />
                    {formatSalary(job.salaryMin, job.salaryMax)}
                  </span>

                  {job.createdAt && (
                    <span>
                      <CalendarDays size={16} />
                      {formatDate(job.createdAt)}
                    </span>
                  )}
                </div>

                <div className="saved-job-description">
                  <p>
                    {job.description || "No description available."}
                  </p>
                </div>

                {Array.isArray(job.skills) &&
                  job.skills.length > 0 && (
                    <div className="saved-job-skills">
                      {job.skills.map((skill, index) => (
                        <span key={`${skill}-${index}`}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                <div className="saved-job-footer">
                  <span className="saved-job-status">
                    {isApplied
                      ? "Application submitted"
                      : job.status !== "OPEN"
                        ? "Job closed"
                        : "Saved job"}
                  </span>

                  <div className="saved-job-actions">
                    <button
                      type="button"
                      className="saved-details-btn"
                      onClick={() => setViewJob(job)}
                    >
                      <Eye size={16} />
                      View Details
                    </button>

                    <button
                      type="button"
                      className={`saved-apply-btn ${
                        isApplied ? "applied" : ""
                      }`}
                      onClick={() => handleApply(job)}
                      disabled={isApplied || job.status !== "OPEN"}
                    >
                      {isApplied
                        ? "Applied"
                        : job.status !== "OPEN"
                          ? "Closed"
                          : "Apply Now"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedJob && (
        <ApplyJob
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onSuccess={handleApplySuccess}
        />
      )}

      {viewJob && (
        <div
          className="saved-details-overlay"
          onClick={() => setViewJob(null)}
        >
          <div
            className="saved-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="saved-details-close"
              onClick={() => setViewJob(null)}
              aria-label="Close details"
            >
              <X size={21} />
            </button>

            <h2>{viewJob.title}</h2>
            <p className="saved-details-company">
              <Building2 size={17} />
              {viewJob.company?.name || "Company"}
            </p>

            <div className="saved-details-info">
              <p>
                <MapPin size={16} />
                {viewJob.location || "Location not specified"}
              </p>
              <p>
                <BriefcaseBusiness size={16} />
                {formatJobType(viewJob.type)}
              </p>
              <p>
                <IndianRupee size={16} />
                {formatSalary(viewJob.salaryMin, viewJob.salaryMax)}
              </p>
            </div>

            <h4>Job Description</h4>
            <p className="saved-details-description">
              {viewJob.description || "No description available."}
            </p>

            {Array.isArray(viewJob.skills) &&
              viewJob.skills.length > 0 && (
                <>
                  <h4>Required Skills</h4>
                  <div className="saved-job-skills">
                    {viewJob.skills.map((skill, index) => (
                      <span key={`${skill}-${index}`}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </>
              )}

            <div className="saved-details-modal-footer">
              {appliedJobs.includes(String(viewJob.id)) ? (
                <button
                  type="button"
                  className="saved-apply-btn applied"
                  disabled
                >
                  Applied
                </button>
              ) : viewJob.status !== "OPEN" ? (
                <button
                  type="button"
                  className="saved-apply-btn"
                  disabled
                >
                  Closed
                </button>
              ) : (
                <button
                  type="button"
                  className="saved-apply-btn"
                  onClick={() => {
                    const job = viewJob;
                    setViewJob(null);
                    handleApply(job);
                  }}
                >
                  Apply Now
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SavedJobs;
