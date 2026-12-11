
import { useEffect, useState } from "react";
import {
  FileText,
  BriefcaseBusiness,
  Clock,
  CheckCircle,
  MapPin,
  CalendarDays,
} from "lucide-react";
import api from "../../api/axios";
import "./MyApplications.css";

function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await api.get("/applications/my");
        const result = response.data;

        const applicationList = Array.isArray(result)
          ? result
          : result.applications ??
            result.data?.applications ??
            result.data ??
            [];

        setApplications(
          Array.isArray(applicationList) ? applicationList : []
        );
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load applications."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const getStatus = (application) => {
    return (
      application.applicationStatus ||
      application.status ||
      "APPLIED"
    ).toUpperCase();
  };

  const totalApplications = applications.length;

  const underReview = applications.filter((application) =>
    ["APPLIED", "PENDING", "UNDER_REVIEW"].includes(getStatus(application))
  ).length;

  const shortlisted = applications.filter((application) =>
    ["SHORTLISTED", "INTERVIEW", "SELECTED"].includes(
      getStatus(application)
    )
  ).length;

  const getStatusLabel = (status) => {
    const labels = {
      APPLIED: "Applied",
      PENDING: "Pending",
      UNDER_REVIEW: "Under Review",
      SHORTLISTED: "Shortlisted",
      INTERVIEW: "Interview",
      SELECTED: "Selected",
      REJECTED: "Rejected",
      ACCEPTED: "Accepted",
      WITHDRAWN: "Withdrawn",
    };

    return labels[status] || status.replaceAll("_", " ");
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="candidate-dashboard applications-page">
        <div className="dashboard-heading">
          <h2>My Applications</h2>
          <p>Track the status of jobs you have applied for.</p>
        </div>
        <div className="applications-loading">
          Loading your applications...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="candidate-dashboard applications-page">
        <div className="dashboard-heading">
          <h2>My Applications</h2>
          <p>Track the status of jobs you have applied for.</p>
        </div>
        <div className="applications-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="candidate-dashboard applications-page">
      <div className="dashboard-heading">
        <div>
          <h2>My Applications</h2>
          <p>Track and manage the jobs you have applied for.</p>
        </div>
      </div>

      <div className="application-stats">
        <div className="application-stat-card">
          <div className="application-stat-icon total-icon">
            <FileText size={22} />
          </div>
          <div>
            <h3>{totalApplications}</h3>
            <p>Total Applications</p>
          </div>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon review-icon">
            <Clock size={22} />
          </div>
          <div>
            <h3>{underReview}</h3>
            <p>Pending / Under Review</p>
          </div>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon shortlisted-icon">
            <CheckCircle size={22} />
          </div>
          <div>
            <h3>{shortlisted}</h3>
            <p>Shortlisted</p>
          </div>
        </div>
      </div>

      <div className="applications-section">
        <div className="applications-section-heading">
          <div>
            <h3>Recent Applications</h3>
            <p>Here are the jobs you have applied for.</p>
          </div>
          <span>{totalApplications} Applications</span>
        </div>

        {applications.length === 0 ? (
          <div className="empty-applications">
            <div className="empty-applications-icon">
              <FileText size={30} />
            </div>
            <h4>No applications yet</h4>
            <p>
              You haven't applied for any jobs yet. Explore jobs and
              submit your first application.
            </p>
          </div>
        ) : (
          <div className="application-list">
            {applications.map((application) => {
              const status = getStatus(application);
              const job = application.job || {};

              return (
                <div
                  className="application-card"
                  key={
                    application.applicationId ||
                    application.id
                  }
                >
                  <div className="application-card-main">
                    <div className="application-company-icon">
                      <BriefcaseBusiness size={23} />
                    </div>

                    <div className="application-job-info">
                      <h4>
                        {job.title ||
                          application.jobTitle ||
                          "Job Application"}
                      </h4>

                      <p className="application-company">
                        {job.companyName ||
                          job.employer?.companyName ||
                          application.companyName ||
                          "Company"}
                      </p>

                      <div className="application-job-meta">
                        {(job.location || application.location) && (
                          <span>
                            <MapPin size={14} />
                            {job.location || application.location}
                          </span>
                        )}

                        {(job.jobType || job.type) && (
                          <span>
                            <BriefcaseBusiness size={14} />
                            {job.jobType || job.type}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="application-card-footer">
                    <div className="application-date">
                      <CalendarDays size={15} />
                      <span>
                        Applied on{" "}
                        {formatDate(
                          application.appliedAt ||
                          application.createdAt
                        )}
                      </span>
                    </div>

                    <span
                      className={`application-status status-${status.toLowerCase().replaceAll("_", "-")}`}
                    >
                      {getStatusLabel(status)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyApplications;
