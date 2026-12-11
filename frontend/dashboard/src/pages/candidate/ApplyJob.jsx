
import { useEffect, useState } from "react";
import { X, LoaderCircle, FileText } from "lucide-react";
import api from "../../api/axios";
import { applyForJob } from "../../api/applicationApi";
import "./ApplyJob.css";

function ApplyJob({ job, onClose, onSuccess }) {
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeLink, setResumeLink] = useState("");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const fetchProfile = async () => {
      try {
        const response = await api.get("/profile");

        if (ignore) return;

        const profile = response.data.profile;

        setCoverLetter(profile?.coverLetter || "");
        setResumeLink(profile?.resumeUrl || "");
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Unable to load your profile. You can enter your details below."
          );
        }
      } finally {
        if (!ignore) setLoadingProfile(false);
      }
    };

    fetchProfile();

    return () => {
      ignore = true;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!coverLetter.trim()) {
      setError("Please enter your cover letter.");
      return;
    }

    if (!resumeLink.trim()) {
      setError("Please provide your resume URL.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await applyForJob(job.id, {
        coverLetter: coverLetter.trim(),
        resumeLink: resumeLink.trim(),
      });

      onSuccess(response.message || "Application submitted successfully!");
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
            <p>{job.title} · {job.company?.name || "Company"}</p>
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
            <p>Loading your profile...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="apply-form-group">
              <label htmlFor="coverLetter">Cover Letter</label>
              <textarea
                id="coverLetter"
                rows="7"
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Write why you are interested in this position..."
                required
              />
            </div>

            <div className="apply-form-group">
              <label htmlFor="resumeLink">Resume URL</label>
              <div className="resume-input-wrapper">
                <FileText size={18} />
                <input
                  id="resumeLink"
                  type="url"
                  value={resumeLink}
                  onChange={(e) => setResumeLink(e.target.value)}
                  placeholder="https://example.com/my-resume.pdf"
                  required
                />
              </div>
              <small>
                Your saved resume URL is pre-filled when available.
              </small>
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
                disabled={submitting}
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
