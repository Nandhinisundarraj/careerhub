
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
  const [removingJobIds, setRemovingJobIds] = useState([]);

  // Fetch saved jobs and applied jobs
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

  // Format salary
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

  // Format job type
  const formatJobType = (type) => {
    const labels = {
      FULL_TIME: "Full Time",
      PART_TIME: "Part Time",
      INTERNSHIP: "Internship",
      REMOTE: "Remote",
    };

    return labels[type] || type;
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Remove saved job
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

  // Open application modal
  const handleApply = (job) => {
    setMessage("");
    setSelectedJob(job);
  };

  // After successful application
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

      {/* Message */}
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

      {/* Loading */}
      {loading && (
        <div className="saved-jobs-loading">
          <LoaderCircle size={28} className="loading-spinner" />
          <p>Loading saved jobs...</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && savedJobs.length === 0 && (
        <div className="empty-applications">
          <Bookmark size={35} />
          <h4>No saved jobs yet</h4>
          <p>Jobs you save from Find Jobs will appear here.</p>
        </div>
      )}

      {/* Saved Jobs List */}
      {!loading && !error && savedJobs.length > 0 && (
        <div className="saved-jobs-list">
          {savedJobs.map((item) => {
            const job = item.job ?? item;
            const jobId = String(item.jobId || job.id);

            const isApplied = appliedJobs.includes(jobId);
            const isRemoving = removingJobIds.includes(jobId);

            return (
              <article className="saved-job-card" key={item.id}>
                {/* Job Header */}
                <div className="saved-job-header">
                  <div className="saved-job-company-icon">
                    <Building2 size={25} />
                  </div>

                  <div className="saved-job-title">
                    <h3>{job.title || "Job Title"}</h3>

                    <p>
                      {job.company?.name || "Company"}
                    </p>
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
                      <LoaderCircle size={19} className="loading-spinner" />
                    ) : (
                      <Bookmark size={20} fill="currentColor" />
                    )}
                  </button>
                </div>

                {/* Job Details */}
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

                {/* Description */}
                <div className="saved-job-description">
                  <p>{job.description || "No description available."}</p>
                </div>

                {/* Skills */}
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

                {/* Footer */}
                <div className="saved-job-footer">
                  <span className="saved-job-status">
                    {isApplied ? "Application submitted" : "Saved job"}
                  </span>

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
              </article>
            );
          })}
        </div>
      )}

      {/* Apply Job Modal */}
      {selectedJob && (
        <ApplyJob
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onSuccess={handleApplySuccess}
        />
      )}
    </div>
  );
}

export default SavedJobs;
