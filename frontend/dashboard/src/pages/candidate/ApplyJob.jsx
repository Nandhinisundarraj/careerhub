
import { useEffect, useState } from "react";
import { X, LoaderCircle, FileText } from "lucide-react";
import api from "../../api/axios";
import { applyForJob } from "../../api/applicationApi";
import "./ApplyJob.css";

function ApplyJob({ job, onClose, onSuccess }) {
  const [coverLetter, setCoverLetter] = useState("");
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState("");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const fetchApplicationDetails = async () => {
      try {
        const [profileResponse, resumesResponse] = await Promise.all([
          api.get("/profile"),
          api.get("/profile/resumes"),
        ]);

        if (ignore) return;

        const profile = profileResponse.data.profile;
        const resumeData =
          resumesResponse.data.resumes ||
          resumesResponse.data.data ||
          [];

        setCoverLetter(profile?.coverLetter || "");
        setResumes(Array.isArray(resumeData) ? resumeData : []);

        // Select the first uploaded resume by default.
        if (resumeData.length > 0) {
          setResumeId(resumeData[0].id);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Unable to load your profile and resumes. Please try again."
          );
        }
      } finally {
        if (!ignore) {
          setLoadingProfile(false);
        }
      }
    };

    fetchApplicationDetails();

    return () => {
      ignore = true;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!resumeId) {
      setError("Please select a resume before applying.");
      return;
    }

    if (!coverLetter.trim()) {
      setError("Please enter your cover letter.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await applyForJob(job.id, {
        coverLetter: coverLetter.trim(),
        resumeId,
      });

      onSuccess(
        response.message || "Application submitted successfully!"
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit your application. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="apply-modal-overlay" onClick={onClose}>
      <div
        className="apply-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-modal-title"
      >
        <div className="apply-modal-header">
          <div>
            <h2 id="apply-modal-title">Apply for this Job</h2>
            <p>
              {job.title} · {job.company?.name || "Company"}
            </p>
          </div>

          <button
            type="button"
            className="apply-modal-close"
            onClick={onClose}
            aria-label="Close application form"
          >
            <X size={21} />
          </button>
        </div>

        {loadingProfile ? (
          <div className="apply-profile-loading">
            <LoaderCircle className="loading-spinner" size={25} />
            <p>Loading your profile and resumes...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="apply-form-group">
              <label htmlFor="resumeId">Select Resume *</label>

              <div className="resume-input-wrapper">
                <FileText size={18} />

                <select
                  id="resumeId"
                  value={resumeId}
                  onChange={(e) => setResumeId(e.target.value)}
                  required
                  disabled={resumes.length === 0}
                >
                  <option value="">
                    {resumes.length === 0
                      ? "No resumes uploaded"
                      : "Choose your resume"}
                  </option>

                  {resumes.map((resume) => (
                    <option key={resume.id} value={resume.id}>
                      {resume.name}
                    </option>
                  ))}
                </select>
              </div>

              <small>
                Select the resume you want to send to this employer.
              </small>

              {resumes.length === 0 && (
                <small className="apply-resume-warning">
                  Please upload a resume in My Profile before applying.
                </small>
              )}
            </div>

            <div className="apply-form-group">
              <label htmlFor="coverLetter">Cover Letter *</label>

              <textarea
                id="coverLetter"
                rows="7"
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Write why you are interested in this position..."
                required
              />
            </div>

            {error && (
              <div className="apply-form-error" role="alert">
                {error}
              </div>
            )}

            <div className="apply-modal-actions">
              <button
                type="button"
                className="apply-cancel-btn"
                onClick={onClose}
                disabled={submitting}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="apply-submit-btn"
                disabled={
                  submitting ||
                  !resumeId ||
                  resumes.length === 0
                }
              >
                {submitting ? "Submitting..." : "Submit Application"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default ApplyJob;
