
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  getApplicantProfile,
  updateApplicantStatus,
} from "../../api/employerApi";

import Toast from "../../components/common/Toast";
import "./Employer.css";

function ApplicantProfile() {
  const { applicationId } = useParams();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("APPLIED");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  const [toast, setToast] = useState("");
  const [toastType, setToastType] = useState("success");

  // Fetch applicant profile
  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getApplicantProfile(applicationId);
      const data = response.data;

      setProfile(data);
      setSelectedStatus(data.applicationStatus);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load applicant profile"
      );
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Automatically update status when dropdown changes
  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;

    if (!["SHORTLISTED", "REJECTED"].includes(newStatus)) {
      return;
    }

    if (newStatus === profile.applicationStatus) {
      return;
    }

    try {
      setUpdating(true);

      await updateApplicantStatus(applicationId, newStatus);

      setSelectedStatus(newStatus);

      setProfile((prev) => ({
        ...prev,
        applicationStatus: newStatus,
      }));

      setToast("Application status updated successfully");
      setToastType("success");
    } catch (err) {
      setToast(
        err.response?.data?.message ||
          "Failed to update application status"
      );
      setToastType("error");
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not provided";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const renderList = (items, type) => {
    if (!items || items.length === 0) {
      return <p className="profile-empty">No information provided.</p>;
    }

    if (type === "skills") {
      return (
        <div className="applicant-skills">
          {items.map((skill, index) => (
            <span className="applicant-skill" key={index}>
              {typeof skill === "string" ? skill : skill.name}
            </span>
          ))}
        </div>
      );
    }

    return (
      <div className="applicant-detail-list">
        {items.map((item, index) => (
          <div className="applicant-detail-item" key={item.id || index}>
            {type === "education" ? (
              <>
                <h4>{item.degree || item.title || "Education"}</h4>
                <p>{item.institution || item.school || ""}</p>
                {item.field && <p>{item.field}</p>}
                {item.startDate && (
                  <p>
                    {formatDate(item.startDate)}
                    {item.endDate
                      ? ` - ${formatDate(item.endDate)}`
                      : ""}
                  </p>
                )}
              </>
            ) : (
              <>
                <h4>{item.position || item.title || "Experience"}</h4>
                <p>{item.company || item.organization || ""}</p>
                {item.description && <p>{item.description}</p>}
                {item.startDate && (
                  <p>
                    {formatDate(item.startDate)}
                    {item.endDate
                      ? ` - ${formatDate(item.endDate)}`
                      : " - Present"}
                  </p>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    );
  };

  const closeToast = () => {
    setToast("");
  };

  if (loading) {
    return (
      <div className="applicant-message">
        Loading applicant profile...
      </div>
    );
  }

  if (error) {
    return (
      <div className="applicant-error">
        <p>{error}</p>
        <button onClick={fetchProfile}>Try Again</button>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="applicant-message">
        Applicant profile not found.
      </div>
    );
  }

  const applicant = profile.applicant || {};
  const job = profile.job || {};

  const resumeUrl = profile.resumeViewUrl || profile.resumeLink;

  return (
    <div className="applicant-profile-page">
      {toast && (
        <Toast
          message={toast}
          type={toastType}
          onClose={closeToast}
        />
      )}

      {/* Back Button */}
      <button
        className="applicant-back-button"
        onClick={() => navigate("/employer/applicants")}
      >
        ← Back to Applicants
      </button>

      {/* Page Header and Status Dropdown */}
      <div className="applicant-profile-top-header">
        <div className="applicant-profile-title">
          <h2>Applicant Profile</h2>
          <p>Review candidate information and application details.</p>
        </div>

        <div className="applicant-status-controls">
          <select
            value={selectedStatus}
            onChange={handleStatusChange}
            disabled={updating}
            aria-label="Application status"
          >
            <option value="APPLIED">Applied</option>
            <option value="SHORTLISTED">Shortlisted</option>
            <option value="REJECTED">Rejected</option>
          </select>

          {updating && (
            <span className="status-updating-text">
              Updating...
            </span>
          )}
        </div>
      </div>

      {/* Candidate Information */}
      <div className="applicant-profile-card">
        <div className="applicant-profile-main">
          <div className="applicant-avatar">
            {applicant.name?.charAt(0)?.toUpperCase() || "A"}
          </div>

          <div>
            <h3>{applicant.name || "Candidate"}</h3>
            <p>{applicant.headline || "No headline provided"}</p>
          </div>
        </div>

        <div className="applicant-contact-details">
          <p>
            <strong>Email:</strong> {applicant.email || "Not provided"}
          </p>
          <p>
            <strong>Phone:</strong> {applicant.phone || "Not provided"}
          </p>
          <p>
            <strong>Location:</strong>{" "}
            {applicant.location || "Not provided"}
          </p>
        </div>

        {applicant.bio && (
          <div className="applicant-bio">
            <h4>About</h4>
            <p>{applicant.bio}</p>
          </div>
        )}

        <div className="applicant-social-links">
          {applicant.website && (
            <a href={applicant.website} target="_blank" rel="noreferrer">
              Website
            </a>
          )}

          {applicant.linkedin && (
            <a href={applicant.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          )}

          {applicant.github && (
            <a href={applicant.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
          )}
        </div>
      </div>

      {/* Skills */}
      <div className="applicant-profile-section">
        <h3>Skills</h3>
        {renderList(applicant.skills, "skills")}
      </div>

      {/* Education */}
      <div className="applicant-profile-section">
        <h3>Education</h3>
        {renderList(applicant.education, "education")}
      </div>

      {/* Experience */}
      <div className="applicant-profile-section">
        <h3>Work Experience</h3>
        {renderList(applicant.experiences, "experience")}
      </div>

      {/* Application Details */}
      <div className="applicant-profile-section">
        <h3>Application Details</h3>

        <div className="application-detail-grid">
          <div>
            <span>Job Title</span>
            <strong>{job.title || "Not available"}</strong>
          </div>

          <div>
            <span>Company</span>
            <strong>{job.company || "Not available"}</strong>
          </div>

          <div>
            <span>Applied Date</span>
            <strong>{formatDate(profile.appliedAt)}</strong>
          </div>

          <div>
            <span>Application Status</span>
            <strong>
              {profile.applicationStatus?.replace("_", " ")}
            </strong>
          </div>
        </div>

        {profile.coverLetter && (
          <div className="applicant-cover-letter">
            <h4>Cover Letter</h4>
            <p>{profile.coverLetter}</p>
          </div>
        )}

        {/* Submitted Resume */}
        <div className="applicant-resume">
          <h4>Resume</h4>

          {resumeUrl ? (
            <>
              <p>{profile.resumeName || "Submitted Resume"}</p>

              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                View Resume ↗
              </a>
            </>
          ) : (
            <p className="profile-empty">
              No resume was submitted with this application.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default ApplicantProfile;
