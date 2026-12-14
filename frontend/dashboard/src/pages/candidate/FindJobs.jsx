
import { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Building2,
  IndianRupee,
  CalendarDays,
  LoaderCircle,
  X,
  Bookmark,
  Eye,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../../api/axios";
import ApplyJob from "./ApplyJob";
import "./FindJobs.css";

function FindJobs() {
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("");

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [meta, setMeta] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  });

  const [savedJobs, setSavedJobs] = useState([]);
  const [savingJobIds, setSavingJobIds] = useState([]);
  const [saveMessage, setSaveMessage] = useState("");

  // Applied jobs
  const [appliedJobIds, setAppliedJobIds] = useState([]);

  // Selected job for Apply modal
  const [selectedJob, setSelectedJob] = useState(null);

  // Fetch jobs
  useEffect(() => {
    let ignore = false;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/jobs", {
          params: {
            q: searchTerm.trim() || undefined,
            location: location.trim() || undefined,
            type: jobType || undefined,
            page,
            limit: 10,
          },
        });

        if (ignore) return;

        setJobs(response.data.data || []);

        setMeta(
          response.data.meta || {
            page: 1,
            total: 0,
            totalPages: 1,
          }
        );
      } catch (err) {
        if (ignore) return;

        setJobs([]);
        setError(
          err.response?.data?.message ||
            "Unable to load jobs. Please try again."
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    }, 350);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [searchTerm, location, jobType, page, refreshKey]);

  // Fetch saved jobs
  useEffect(() => {
    let ignore = false;

    const fetchSavedJobs = async () => {
      try {
        const response = await api.get("/saved-jobs");

        if (ignore) return;

        const savedJobList = response.data.data || [];

        const savedJobIds = savedJobList
          .map((item) => String(item.jobId || item.job?.id))
          .filter((id) => id !== "undefined" && id !== "null");

        setSavedJobs(savedJobIds);
      } catch (err) {
        if (!ignore) {
          console.error("Failed to fetch saved jobs:", err);
        }
      }
    };

    fetchSavedJobs();

    return () => {
      ignore = true;
    };
  }, []);

  // Fetch already applied jobs
  useEffect(() => {
    let ignore = false;

    const fetchAppliedJobs = async () => {
      try {
        const response = await api.get("/applications/my");

        if (ignore) return;

        const applications = response.data.data || [];

        const appliedIds = applications
          .map((application) => {
            return application.jobId || application.job?.id;
          })
          .filter(Boolean)
          .map(String);

        setAppliedJobIds(appliedIds);
      } catch (err) {
        if (!ignore) {
          console.error("Failed to fetch applied jobs:", err);
        }
      }
    };

    fetchAppliedJobs();

    return () => {
      ignore = true;
    };
  }, []);

  // Navigate to job details
  const handleJobClick = (job) => {
    navigate(`/candidate/jobs/${job.id}`);
  };

  // Save or remove a job
  const handleSaveJob = async (e, job) => {
    e.stopPropagation();

    const jobId = String(job.id);

    if (savingJobIds.includes(jobId)) return;

    setSavingJobIds((previous) => [...previous, jobId]);
    setSaveMessage("");

    try {
      const isSaved = savedJobs.includes(jobId);

      if (isSaved) {
        await api.delete(`/saved-jobs/${job.id}`);

        setSavedJobs((previous) =>
          previous.filter((id) => id !== jobId)
        );

        setSaveMessage("Job removed from saved jobs.");
      } else {
        await api.post(`/saved-jobs/${job.id}`);

        setSavedJobs((previous) =>
          previous.includes(jobId)
            ? previous
            : [...previous, jobId]
        );

        setSaveMessage("Job saved successfully!");
      }
    } catch (err) {
      setSaveMessage(
        err.response?.data?.message ||
          "Unable to update saved job. Please try again."
      );
    } finally {
      setSavingJobIds((previous) =>
        previous.filter((id) => id !== jobId)
      );
    }
  };

  // Open Apply Job modal
  const handleApplyJob = (e, job) => {
    e.stopPropagation();

    if (appliedJobIds.includes(String(job.id))) return;

    setSelectedJob(job);
  };

  // After successful application
  const handleApplySuccess = (successMessage) => {
    if (selectedJob) {
      setAppliedJobIds((previous) =>
        previous.includes(String(selectedJob.id))
          ? previous
          : [...previous, String(selectedJob.id)]
      );
    }

    setSelectedJob(null);
    setSaveMessage(
      successMessage || "Application submitted successfully!"
    );
  };

  // Clear filters
  const clearFilters = () => {
    setSearchTerm("");
    setLocation("");
    setJobType("");
    setPage(1);
    setSaveMessage("");
  };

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

  return (
    <div className="find-jobs-page">
      {/* Heading */}
      <div className="find-jobs-heading">
        <div>
          <h1>Find Jobs</h1>
          <p>
            Discover opportunities that match your skills and career goals.
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="find-jobs-search">
        <div className="search-field keyword-field">
          <Search size={19} />

          <input
            type="text"
            placeholder="Job title, skills, or keywords"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
          />

          {searchTerm && (
            <button
              type="button"
              className="clear-input-btn"
              onClick={() => {
                setSearchTerm("");
                setPage(1);
              }}
              aria-label="Clear keyword search"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <div className="search-field location-field">
          <MapPin size={19} />

          <input
            type="text"
            placeholder="Location"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="search-field type-field">
          <BriefcaseBusiness size={19} />

          <select
            value={jobType}
            onChange={(e) => {
              setJobType(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Job Types</option>
            <option value="FULL_TIME">Full Time</option>
            <option value="PART_TIME">Part Time</option>
            <option value="INTERNSHIP">Internship</option>
            <option value="REMOTE">Remote</option>
          </select>
        </div>

        <button
          type="button"
          className="clear-filters-btn"
          onClick={clearFilters}
        >
          <X size={16} />
          Clear
        </button>
      </div>

      {/* Results Heading */}
      <div className="jobs-results-heading">
        <div>
          <h2>Available Jobs</h2>
          <p>
            {loading
              ? "Searching jobs..."
              : `${meta.total || 0} jobs found`}
          </p>
        </div>
      </div>

      {/* Save / Apply Message */}
      {saveMessage && (
        <div className="apply-message" role="status">
          {saveMessage}

          <button
            type="button"
            onClick={() => setSaveMessage("")}
            aria-label="Close message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="jobs-loading">
          <LoaderCircle className="loading-spinner" size={30} />
          <p>Finding jobs for you...</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="jobs-empty-state">
          <BriefcaseBusiness size={36} />
          <h3>Something went wrong</h3>
          <p>{error}</p>

          <button
            type="button"
            onClick={() =>
              setRefreshKey((current) => current + 1)
            }
          >
            Try Again
          </button>
        </div>
      )}

      {/* Job Listings */}
      {!loading && !error && jobs.length > 0 && (
        <div className="jobs-list">
          {jobs.map((job) => {
            const jobId = String(job.id);
            const isSaved = savedJobs.includes(jobId);
            const isSaving = savingJobIds.includes(jobId);
            const isApplied = appliedJobIds.includes(jobId);

            return (
              <article
                className="job-card clickable-job-card"
                key={job.id}
                role="link"
                tabIndex={0}
                onClick={() => handleJobClick(job)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleJobClick(job);
                  }
                }}
              >
                <div className="job-card-top">
                  <div className="company-logo">
                    <Building2 size={25} />
                  </div>

                  <div className="job-main-info">
                    <h3>{job.title}</h3>

                    <p className="company-name">
                      {job.company?.name || "Company"}
                    </p>
                  </div>

                  <span className="job-type-badge">
                    {formatJobType(job.type)}
                  </span>

                  <button
                    type="button"
                    className={`save-job-btn ${
                      isSaved ? "saved" : ""
                    }`}
                    onClick={(e) => handleSaveJob(e, job)}
                    disabled={isSaving}
                    title={isSaved ? "Remove saved job" : "Save job"}
                    aria-label={isSaved ? "Remove saved job" : "Save job"}
                  >
                    {isSaving ? (
                      <LoaderCircle
                        size={20}
                        className="loading-spinner"
                      />
                    ) : (
                      <Bookmark
                        size={20}
                        fill={isSaved ? "currentColor" : "none"}
                      />
                    )}
                  </button>
                </div>

                <div className="job-description">
                  <p>{job.description}</p>
                </div>

                <div className="job-meta">
                  <span>
                    <MapPin size={16} />
                    {job.location || "Location not specified"}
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

                {Array.isArray(job.skills) &&
                  job.skills.length > 0 && (
                    <div className="job-skills">
                      {job.skills.map((skill, index) => (
                        <span key={`${skill}-${index}`}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                <div className="job-card-footer">
                  <span className="applicant-count">
                    {job._count?.applications ?? 0} applicants
                  </span>

                  <div className="job-card-actions">
                    {isApplied ? (
                      <span className="applied-status">
                        <span className="applied-status-dot" />
                        Applied
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="apply-job-btn"
                        onClick={(e) => handleApplyJob(e, job)}
                      >
                        Apply Now
                      </button>
                    )}

                    <button
                      type="button"
                      className="view-job-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleJobClick(job);
                      }}
                    >
                      <Eye size={16} />
                      View Details
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* No Results */}
      {!loading && !error && jobs.length === 0 && (
        <div className="jobs-empty-state">
          <BriefcaseBusiness size={38} />
          <h3>No jobs found</h3>

          <p>
            We couldn't find jobs matching your search. Try another
            keyword or change your filters.
          </p>

          <button type="button" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && meta.totalPages > 1 && (
        <div className="jobs-pagination">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Previous
          </button>

          <span>
            Page {meta.page} of {meta.totalPages}
          </span>

          <button
            type="button"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </button>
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

export default FindJobs;
