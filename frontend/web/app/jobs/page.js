
import { getAllJobs } from "../../lib/api";
import "./jobs.css";

export const dynamic = "force-dynamic";

function formatSalary(min, max) {
  if (min && max) {
    return `₹${min.toLocaleString("en-IN")} - ₹${max.toLocaleString("en-IN")}`;
  }

  if (min) return `From ₹${min.toLocaleString("en-IN")}`;
  if (max) return `Up to ₹${max.toLocaleString("en-IN")}`;

  return "Salary not specified";
}

function formatJobType(type) {
  if (!type) return "Not specified";

  return type.replaceAll("_", " ").toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function JobsPage({ searchParams }) {
  const params = await searchParams;

  const result = await getAllJobs({
    q: params?.q || "",
    location: params?.location || "",
    type: params?.type || "",
  });

  const jobs = result.data || [];

  return (
    <main className="public-jobs-page">
      <div className="public-jobs-container">

        <form action="/jobs" method="GET" className="jobs-search-bar">
          <input
            type="text"
            name="q"
            defaultValue={params?.q || ""}
            placeholder="Job title, skills, or keywords"
          />

          <input
            type="text"
            name="location"
            defaultValue={params?.location || ""}
            placeholder="Location"
          />

          <select name="type" defaultValue={params?.type || ""}>
            <option value="">All Job Types</option>
            <option value="FULL_TIME">Full Time</option>
            <option value="PART_TIME">Part Time</option>
            <option value="INTERNSHIP">Internship</option>
            <option value="REMOTE">Remote</option>
          </select>

          <button type="submit" className="search-jobs-btn">
            Search
          </button>

          <a href="/jobs" className="clear-jobs-btn">
            Clear
          </a>
        </form>

        <div className="jobs-heading">
          <h1>Available Jobs</h1>
          <p>{jobs.length} jobs found</p>
        </div>

        {jobs.length === 0 ? (
          <div className="no-jobs">
            <h2>No jobs found</h2>
            <p>Try changing your search filters.</p>
            <a href="/jobs">Clear Filters</a>
          </div>
        ) : (
          <div className="public-jobs-grid">
            {jobs.map((job) => (
              <article className="public-job-card" key={job.id}>

                <div className="job-card-header">
                  <div className="company-icon">▦</div>

                  <div className="job-title-section">
                    <h2>{job.title}</h2>
                    <p>{job.company?.name || "Company"}</p>
                  </div>

                  <span className="job-type-badge">
                    {formatJobType(job.type)}
                  </span>
                </div>

                <p className="job-description">
                  {job.description}
                </p>

                <div className="job-meta">
                  <span>⌖ {job.location || "Location not specified"}</span>
                  <span>₹ {formatSalary(job.salaryMin, job.salaryMax)}</span>
                  <span>▦ {formatDate(job.createdAt)}</span>
                </div>

                {job.skills?.length > 0 && (
                  <div className="job-skills">
                    {job.skills.map((skill, index) => (
                      <span key={`${skill}-${index}`}>{skill}</span>
                    ))}
                  </div>
                )}

                <div className="job-card-footer">
                  <span>
                    {job._count?.applications || 0} applicants
                  </span>

                  <a
                    href={`https://careerhub-chi-seven.vercel.app/login?jobId=${encodeURIComponent(job.id)}`}
                    className="apply-job-btn"
                  >
                    Apply Now
                  </a>
                </div>

              </article>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}
