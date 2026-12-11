
import { useEffect, useState } from "react";
import {
  useNavigate,
  useSearchParams,
  useLocation,
} from "react-router-dom";

import {
  createJob,
  updateJob,
  getEmployerJobs,
} from "../../api/employerApi";

import "./Employer.css";

function PostJob() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const editId = searchParams.get("edit");
  const isEditing = Boolean(editId);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    type: "FULL_TIME",
    salaryMin: "",
    salaryMax: "",
    skills: "",
  });

  const [loading, setLoading] = useState(false);
  const [fetchingJob, setFetchingJob] = useState(isEditing);
  const [error, setError] = useState("");

  // Load selected job details when editing
  useEffect(() => {
    if (!editId) return;

    let isMounted = true;

    const loadJob = async () => {
      try {
        setFetchingJob(true);

        let job = location.state?.job;

        // Fetch jobs if the page was refreshed or opened directly
        if (!job || job.id !== editId) {
          const response = await getEmployerJobs();

          job = response.data?.find(
            (item) => item.id === editId
          );
        }

        if (!job) {
          throw new Error("Job not found.");
        }

        if (isMounted) {
          setFormData({
            title: job.title || "",
            description: job.description || "",
            location: job.location || "",
            type: job.type || "FULL_TIME",
            salaryMin: job.salaryMin ?? "",
            salaryMax: job.salaryMax ?? "",
            skills: Array.isArray(job.skills)
              ? job.skills.join(", ")
              : "",
          });
        }
      } catch (err) {
        console.error("Load job error:", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load job details."
          );
        }
      } finally {
        if (isMounted) {
          setFetchingJob(false);
        }
      }
    };

    loadJob();

    return () => {
      isMounted = false;
    };
  }, [editId, location.state]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const salaryMin =
      formData.salaryMin === ""
        ? null
        : Number(formData.salaryMin);

    const salaryMax =
      formData.salaryMax === ""
        ? null
        : Number(formData.salaryMax);

    if (
      salaryMin !== null &&
      salaryMax !== null &&
      salaryMax < salaryMin
    ) {
      setError(
        "Maximum salary must be greater than minimum salary."
      );
      return;
    }

    const jobData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      location: formData.location.trim(),
      type: formData.type,
      salaryMin,
      salaryMax,
      skills: formData.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
    };

    try {
      setLoading(true);

      let response;

      if (isEditing) {
        response = await updateJob(editId, jobData);
      } else {
        response = await createJob(jobData);
      }

      navigate("/employer/jobs", {
        state: {
          successMessage:
            response.message ||
            (isEditing
              ? "Job updated successfully!"
              : "Job created successfully!"),
        },
      });
    } catch (err) {
      console.error("Save job error:", err);

      setError(
        err.response?.data?.message ||
          `Unable to ${isEditing ? "update" : "create"} job. Please try again.`
      );
    } finally {
      setLoading(false);
    }
  };

  if (fetchingJob) {
    return <p>Loading job details...</p>;
  }

  return (
    <div className="post-job-page">
      <div className="post-job-header">
        <div>
          <h2>{isEditing ? "Edit Job" : "Post a New Job"}</h2>
          <p>
            {isEditing
              ? "Update your job posting details."
              : "Create a job posting and find the right candidates."}
          </p>
        </div>

        <button
          type="button"
          className="cancel-job-button"
          onClick={() => navigate("/employer/jobs")}
        >
          Cancel
        </button>
      </div>

      <form className="post-job-form" onSubmit={handleSubmit}>
        <div className="post-job-section">
          <h3>Basic Information</h3>

          <div className="post-job-field">
            <label>Job Title *</label>
            <input
              type="text"
              name="title"
              placeholder="e.g. Frontend Developer"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="post-job-field">
            <label>Job Description *</label>
            <textarea
              name="description"
              placeholder="Describe the job responsibilities and requirements..."
              value={formData.description}
              onChange={handleChange}
              rows="6"
              required
            />
          </div>

          <div className="post-job-grid">
            <div className="post-job-field">
              <label>Location *</label>
              <input
                type="text"
                name="location"
                placeholder="e.g. Chennai"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>

            <div className="post-job-field">
              <label>Job Type *</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
              >
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="INTERNSHIP">Internship</option>
                <option value="REMOTE">Remote</option>
              </select>
            </div>
          </div>
        </div>

        <div className="post-job-section">
          <h3>Salary Details</h3>

          <div className="post-job-grid">
            <div className="post-job-field">
              <label>Minimum Salary</label>
              <input
                type="number"
                name="salaryMin"
                placeholder="e.g. 30000"
                min="0"
                step="1"
                value={formData.salaryMin}
                onChange={handleChange}
              />
            </div>

            <div className="post-job-field">
              <label>Maximum Salary</label>
              <input
                type="number"
                name="salaryMax"
                placeholder="e.g. 60000"
                min="0"
                step="1"
                value={formData.salaryMax}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        <div className="post-job-section">
          <h3>Required Skills</h3>

          <div className="post-job-field">
            <label>Skills</label>
            <input
              type="text"
              name="skills"
              placeholder="React, JavaScript, Node.js"
              value={formData.skills}
              onChange={handleChange}
            />
            <small>Separate multiple skills using commas.</small>
          </div>
        </div>

        {error && <div className="post-job-error">{error}</div>}

        <div className="post-job-footer">
          <button
            type="button"
            className="cancel-job-button"
            onClick={() => navigate("/employer/jobs")}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="submit-job-button"
            disabled={loading}
          >
            {loading
              ? isEditing
                ? "Updating..."
                : "Posting..."
              : isEditing
              ? "Update Job"
              : "Post Job"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default PostJob;
