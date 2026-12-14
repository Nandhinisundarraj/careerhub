
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  BriefcaseBusiness,
  Building2,
  IndianRupee,
  CalendarDays,
  Clock,
  CheckCircle,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import api from "../../api/axios";
import ApplyJob from "./ApplyJob";
import "./JobDetails.css";

function JobDetails() {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isApplied, setIsApplied] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch complete job details
  useEffect(() => {
    let ignore = false;

    const fetchJobDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/jobs/${jobId}`);

        if (ignore) return;

        const payload = response.data;
        const jobData =
          payload.job ||
          (payload.data && !Array.isArray(payload.data)
            ? payload.data
            : payload);

        if (!jobData?.id) {
          throw new Error("Job details were not found.");
        }

        setJob(jobData);
      } catch (err) {
        if (ignore) return;

        console.error("Fetch job details error:", err);

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load job details."
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchJobDetails();

    return () => {
      ignore = true;
    };
  }, [jobId]);

  // Check whether candidate already applied
  useEffect(() => {
    let ignore = false;

    const checkApplication = async () => {
      try {
        const response = await api.get("/applications/my");

        if (ignore) return;

        const applications = response.data.data || [];

        const alreadyApplied = applications.some(
          (application) =>
            String(application.jobId || application.job?.id) ===
            String(jobId)
        );

        setIsApplied(alreadyApplied);
      } catch (err) {
        if (!ignore) {
          console.error("Failed to check application:", err);
        }
      }
    };

    checkApplication();

    return () => {
      ignore = true;
    };
  }, [jobId]);

  const formatSalary = (min, max) => {
    if (min == null && max == null) {
      return "Not specified";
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

    return labels[type] || type || "Not specified";
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const handleApplySuccess = (message) => {
    setIsApplied(true);
    setShowApplyModal(false);
    setSuccessMessage(message || "Application submitted successfully!");
  };

  const renderList = (items) => {
    if (!items) return null;

    const values = Array.isArray(items)
      ? items
      : typeof items === "string"
        ? items.split("\n").filter(Boolean)
        : [];

    if (values.length === 0) return null;

    return (
      <ul className="job-details-list">
        {values.map((item, index) => (
          <li key={`${item}-${index}`}>{item}</li>
        ))}
      </ul>
    );
  };

  if (loading) {
    return (
      <div className="job-details-loading">
        <LoaderCircle size={32} className="loading-spinner" />
        <p>Loading job details...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="job-details-page">
        <button
          type="button"
          className="back-to-jobs-btn"
          onClick={() => navigate("/candidate/jobs")}
        >
          <ArrowLeft size={17} />
          Back to Find Jobs
        </button>

        <div className="job-details-error">
          <AlertCircle size={36} />
          <h3>Unable to load job</h3>
          <p>{error || "The requested job could not be found."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="job-details-page">
      {/* Back Button */}
      <button
        type="button"
        className="back-to-jobs-btn"
        onClick={() => navigate("/candidate/jobs")}
      >
        <ArrowLeft size={17} />
        Back to Find Jobs
      </button>

      {/* Success Message */}
      {successMessage && (
        <div className="job-details-success">
          <CheckCircle size={19} />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Main Job Header */}
      <div className="job-details-header">
        <div className="job-details-company-logo">
          <Building2 size={32} />
        </div>

        <div className="job-details-heading">
          <span className="job-details-type">
            {formatJobType(job.type)}
          </span>

          <h1>{job.title}</h1>

          <p className="job-details-company-name">
            {job.company?.name || "Company"}
          </p>
        </div>

        <div className="job-details-header-action">
          {isApplied ? (
            <button
              type="button"
              className="details-applied-btn"
              disabled
            >
              <CheckCircle size={17} />
              Already Applied
            </button>
          ) : (
            <button
              type="button"
              className="details-apply-btn"
              onClick={() => setShowApplyModal(true)}
            >
              Apply Now
            </button>
          )}
        </div>
      </div>

      {/* Job Summary */}
      <div className="job-details-summary">
        <div>
          <MapPin size={19} />
          <span>
            <small>Location</small>
            <strong>{job.location || "Not specified"}</strong>
          </span>
        </div>

        <div>
          <IndianRupee size={19} />
          <span>
            <small>Salary</small>
            <strong>
              {formatSalary(job.salaryMin, job.salaryMax)}
            </strong>
          </span>
        </div>

        <div>
          <BriefcaseBusiness size={19} />
          <span>
            <small>Job Type</small>
            <strong>{formatJobType(job.type)}</strong>
          </span>
        </div>

        <div>
          <CalendarDays size={19} />
          <span>
            <small>Posted Date</small>
            <strong>{formatDate(job.createdAt)}</strong>
          </span>
        </div>

        {job.experience && (
          <div>
            <Clock size={19} />
            <span>
              <small>Experience</small>
              <strong>{job.experience}</strong>
            </span>
          </div>
        )}
      </div>

      {/* Job Description */}
      <div className="job-details-content">
        <div className="job-details-main">

          <section className="job-details-section">
            <h2>Job Description</h2>
            <p className="job-details-description">
              {job.description || "No description provided."}
            </p>
          </section>

          {job.responsibilities && (
            <section className="job-details-section">
              <h2>Responsibilities</h2>
              {renderList(job.responsibilities)}
            </section>
          )}

          {job.requirements && (
            <section className="job-details-section">
              <h2>Requirements</h2>
              {renderList(job.requirements)}
            </section>
          )}

          {job.qualifications && (
            <section className="job-details-section">
              <h2>Qualifications</h2>
              {renderList(job.qualifications)}
            </section>
          )}

          {job.benefits && (
            <section className="job-details-section">
              <h2>Benefits</h2>
              {renderList(job.benefits)}
            </section>
          )}

          {Array.isArray(job.skills) && job.skills.length > 0 && (
            <section className="job-details-section">
              <h2>Required Skills</h2>

              <div className="job-details-skills">
                {job.skills.map((skill, index) => (
                  <span key={`${skill}-${index}`}>{skill}</span>
                ))}
              </div>
            </section>
          )}

          {/* Company Information */}
          <section className="job-details-section">
            <h2>About the Company</h2>

            <h3>
              {job.company?.name || "Company"}
            </h3>

            <p className="job-details-description">
              {job.company?.description ||
                job.company?.bio ||
                "Company information is not available."}
            </p>

            {job.company?.website && (
              <a
                href={job.company.website}
                target="_blank"
                rel="noopener noreferrer"
                className="company-website-link"
              >
                Visit Company Website
              </a>
            )}
          </section>
        </div>

        {/* Apply Sidebar */}
        <aside className="job-details-sidebar">
          <h3>Interested in this job?</h3>

          <p>
            Review the job requirements and submit your application.
          </p>

          {isApplied ? (
            <button
              type="button"
              className="details-applied-btn sidebar-apply-btn"
              disabled
            >
              <CheckCircle size={17} />
              Already Applied
            </button>
          ) : (
            <button
              type="button"
              className="details-apply-btn sidebar-apply-btn"
              onClick={() => setShowApplyModal(true)}
            >
              Apply Now
            </button>
          )}

          <div className="sidebar-job-info">
            <p>
              <strong>Job Type:</strong> {formatJobType(job.type)}
            </p>
            <p>
              <strong>Location:</strong> {job.location || "Not specified"}
            </p>
            <p>
              <strong>Applicants:</strong>{" "}
              {job._count?.applications ?? "Not available"}
            </p>
          </div>
        </aside>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <ApplyJob
          job={job}
          onClose={() => setShowApplyModal(false)}
          onSuccess={handleApplySuccess}
        />
      )}
    </div>
  );
}

export default JobDetails;
