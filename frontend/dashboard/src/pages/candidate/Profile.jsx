
import { useEffect, useState } from "react";
import {
  UserRound,
  Save,
  GraduationCap,
  BriefcaseBusiness,
  FileText,
  Globe,
  GitBranch,
  Link,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import api from "../../api/axios";
import "./Profile.css";

function Profile() {
  const { user } = useAuth();

  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    location: user?.location || "",
    headline: user?.headline || "",
    bio: user?.bio || "",
    website: user?.website || "",
    github: user?.github || "",
    linkedin: user?.linkedin || "",
  });

  const [education, setEducation] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [skills, setSkills] = useState(user?.skills || []);
  const [skillInput, setSkillInput] = useState("");

  const [resume, setResume] = useState(null);
  const [resumeUrl, setResumeUrl] = useState("");
  const [coverLetter, setCoverLetter] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [viewingResume, setViewingResume] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Fetch candidate profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/profile");
        const data = response.data.profile;

        if (data) {
          setProfile((previous) => ({
            ...previous,
            ...data,
            email: data.email || user?.email || "",
          }));

          setSkills(data.skills || []);
          setCoverLetter(data.coverLetter || "");
          setResumeUrl(data.resumeUrl || "");
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user?.email]);

  // Handle profile input changes
  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  // Education
  const addEducation = () => {
    setEducation([
      ...education,
      {
        institution: "",
        degree: "",
        fieldOfStudy: "",
        startYear: "",
        endYear: "",
        grade: "",
      },
    ]);
  };

  const updateEducation = (index, field, value) => {
    const updated = [...education];
    updated[index][field] = value;
    setEducation(updated);
  };

  const removeEducation = (index) => {
    setEducation(education.filter((_, i) => i !== index));
  };

  // Experience
  const addExperience = () => {
    setExperiences([
      ...experiences,
      {
        jobTitle: "",
        companyName: "",
        employmentType: "",
        location: "",
        startDate: "",
        endDate: "",
        currentlyWorking: false,
        description: "",
      },
    ]);
  };

  const updateExperience = (index, field, value) => {
    const updated = [...experiences];
    updated[index][field] = value;
    setExperiences(updated);
  };

  const removeExperience = (index) => {
    setExperiences(experiences.filter((_, i) => i !== index));
  };

  // Skills
  const addSkill = () => {
    const newSkill = skillInput.trim();

    if (
      newSkill &&
      !skills.some(
        (skill) =>
          skill.toLowerCase() === newSkill.toLowerCase()
      )
    ) {
      setSkills([...skills, newSkill]);
      setSkillInput("");
    }
  };

  const removeSkill = (skillToRemove) => {
    setSkills(
      skills.filter((skill) => skill !== skillToRemove)
    );
  };

  // Upload resume PDF
  const handleResumeChange = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");
    setMessage("");

    // Validate PDF
    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file.");
      e.target.value = "";
      return;
    }

    // Validate file size (5 MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("Resume size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setResume(file);

    try {
      setUploadingResume(true);

      const formData = new FormData();
      formData.append("resume", file);

      const response = await api.post(
        "/profile/resume",
        formData
      );

      setResumeUrl(response.data.resumeUrl || "");

      setMessage(
        response.data.message ||
          "Resume uploaded successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Resume upload failed. Please try again."
      );

      setResume(null);
      e.target.value = "";
    } finally {
      setUploadingResume(false);
    }
  };

  // View saved resume
  const handleViewResume = async () => {
    let resumeWindow = null;

    try {
      setError("");
      setMessage("");
      setViewingResume(true);

      // Open a blank tab immediately to avoid popup blocking
      resumeWindow = window.open("about:blank", "_blank");

      const response = await api.get("/profile/resume");

      // Backend returns downloadUrl
      const downloadUrl = response.data.downloadUrl;

      if (!downloadUrl) {
        resumeWindow?.close();
        setError("Resume download URL not found.");
        return;
      }

      if (resumeWindow) {
        resumeWindow.location.href = downloadUrl;
      } else {
        setError(
          "Your browser blocked the new tab. Please allow pop-ups and try again."
        );
      }
    } catch (err) {
      resumeWindow?.close();

      setError(
        err.response?.data?.message ||
          "Unable to view your resume."
      );
    } finally {
      setViewingResume(false);
    }
  };

  // Delete saved resume
  const handleDeleteResume = async () => {
    try {
      setError("");
      setMessage("");

      const response = await api.delete("/profile/resume");

      setResume(null);
      setResumeUrl("");

      setMessage(
        response.data.message ||
          "Resume deleted successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete resume."
      );
    }
  };

  // Save profile details
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const profileData = {
        ...profile,
        coverLetter,
        skills,
      };

      const response = await api.put(
        "/profile",
        profileData
      );

      setMessage(
        response.data.message ||
          "Profile updated successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="candidate-dashboard profile-page">

      {/* Page Heading */}
      <div className="dashboard-heading">
        <h2>My Profile</h2>
        <p>
          Manage your personal information and professional details.
        </p>
      </div>

      {/* Success Message */}
      {message && (
        <div className="profile-success-message" role="status">
          {message}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="profile-error-message" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="profile-loading">
          Loading your profile...
        </p>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="profile-form"
        >

          {/* Personal Information */}
          <section className="profile-card">
            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <UserRound size={21} />
              </div>

              <div>
                <h3>Personal Information</h3>
                <p>Update your basic information.</p>
              </div>
            </div>

            <div className="profile-grid">
              <label>
                Full Name
                <input
                  name="name"
                  value={profile.name || ""}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  name="email"
                  value={profile.email || ""}
                  readOnly
                />
                <small>
                  Email is linked to your login account.
                </small>
              </label>

              <label>
                Phone Number
                <input
                  name="phone"
                  value={profile.phone || ""}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </label>

              <label>
                Location
                <input
                  name="location"
                  value={profile.location || ""}
                  onChange={handleChange}
                  placeholder="City, Country"
                />
              </label>

              <label className="profile-full-width">
                Professional Headline
                <input
                  name="headline"
                  value={profile.headline || ""}
                  onChange={handleChange}
                  placeholder="Example: Frontend Developer | React.js"
                />
              </label>

              <label className="profile-full-width">
                About Me
                <textarea
                  name="bio"
                  value={profile.bio || ""}
                  onChange={handleChange}
                  placeholder="Write a short introduction about yourself..."
                  rows="4"
                />
              </label>

              {/* Cover Letter */}
              <label className="profile-full-width">
                Cover Letter
                <textarea
                  name="coverLetter"
                  value={coverLetter}
                  onChange={(e) =>
                    setCoverLetter(e.target.value)
                  }
                  placeholder="Write a cover letter introducing yourself, your skills, experience, and career goals..."
                  rows="6"
                />

                <small>
                  This cover letter will be pre-filled when you
                  apply for jobs. You can edit it before submitting
                  each application.
                </small>
              </label>
            </div>
          </section>

          {/* Education */}
          <section className="profile-card">
            <div className="profile-section-heading profile-heading-between">
              <div className="profile-heading-left">
                <div className="profile-section-icon">
                  <GraduationCap size={21} />
                </div>

                <div>
                  <h3>Education</h3>
                  <p>Add your educational qualifications.</p>
                </div>
              </div>

              <button
                type="button"
                className="profile-add-button"
                onClick={addEducation}
              >
                <Plus size={17} />
                Add Education
              </button>
            </div>

            {education.length === 0 && (
              <p className="profile-empty-text">
                No education details added yet.
              </p>
            )}

            {education.map((item, index) => (
              <div
                className="profile-repeat-item"
                key={index}
              >
                <div className="profile-repeat-heading">
                  <h4>Education {index + 1}</h4>

                  <button
                    type="button"
                    className="profile-delete-button"
                    onClick={() => removeEducation(index)}
                    aria-label="Remove education"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="profile-grid">
                  <label>
                    Institution
                    <input
                      value={item.institution}
                      onChange={(e) =>
                        updateEducation(
                          index,
                          "institution",
                          e.target.value
                        )
                      }
                      placeholder="College or university"
                      required
                    />
                  </label>

                  <label>
                    Degree
                    <input
                      value={item.degree}
                      onChange={(e) =>
                        updateEducation(
                          index,
                          "degree",
                          e.target.value
                        )
                      }
                      placeholder="Example: B.Tech"
                      required
                    />
                  </label>

                  <label>
                    Field of Study
                    <input
                      value={item.fieldOfStudy}
                      onChange={(e) =>
                        updateEducation(
                          index,
                          "fieldOfStudy",
                          e.target.value
                        )
                      }
                      placeholder="Computer Science"
                    />
                  </label>

                  <label>
                    Grade
                    <input
                      value={item.grade}
                      onChange={(e) =>
                        updateEducation(
                          index,
                          "grade",
                          e.target.value
                        )
                      }
                      placeholder="CGPA or percentage"
                    />
                  </label>

                  <label>
                    Start Year
                    <input
                      type="number"
                      value={item.startYear}
                      onChange={(e) =>
                        updateEducation(
                          index,
                          "startYear",
                          e.target.value
                        )
                      }
                      placeholder="2020"
                    />
                  </label>

                  <label>
                    End Year
                    <input
                      type="number"
                      value={item.endYear}
                      onChange={(e) =>
                        updateEducation(
                          index,
                          "endYear",
                          e.target.value
                        )
                      }
                      placeholder="2024"
                    />
                  </label>
                </div>
              </div>
            ))}
          </section>

          {/* Work Experience */}
          <section className="profile-card">
            <div className="profile-section-heading profile-heading-between">
              <div className="profile-heading-left">
                <div className="profile-section-icon">
                  <BriefcaseBusiness size={21} />
                </div>

                <div>
                  <h3>Work Experience</h3>
                  <p>
                    Add your previous or current work experience.
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="profile-add-button"
                onClick={addExperience}
              >
                <Plus size={17} />
                Add Experience
              </button>
            </div>

            {experiences.length === 0 && (
              <p className="profile-empty-text">
                No work experience added yet.
              </p>
            )}

            {experiences.map((item, index) => (
              <div
                className="profile-repeat-item"
                key={index}
              >
                <div className="profile-repeat-heading">
                  <h4>Experience {index + 1}</h4>

                  <button
                    type="button"
                    className="profile-delete-button"
                    onClick={() => removeExperience(index)}
                    aria-label="Remove experience"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="profile-grid">
                  <label>
                    Job Title
                    <input
                      value={item.jobTitle}
                      onChange={(e) =>
                        updateExperience(
                          index,
                          "jobTitle",
                          e.target.value
                        )
                      }
                      placeholder="Example: Software Developer"
                      required
                    />
                  </label>

                  <label>
                    Company Name
                    <input
                      value={item.companyName}
                      onChange={(e) =>
                        updateExperience(
                          index,
                          "companyName",
                          e.target.value
                        )
                      }
                      placeholder="Enter company name"
                      required
                    />
                  </label>

                  <label>
                    Employment Type
                    <select
                      value={item.employmentType}
                      onChange={(e) =>
                        updateExperience(
                          index,
                          "employmentType",
                          e.target.value
                        )
                      }
                    >
                      <option value="">Select type</option>
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Internship">Internship</option>
                      <option value="Contract">Contract</option>
                      <option value="Freelance">Freelance</option>
                    </select>
                  </label>

                  <label>
                    Work Location
                    <input
                      value={item.location}
                      onChange={(e) =>
                        updateExperience(
                          index,
                          "location",
                          e.target.value
                        )
                      }
                      placeholder="Enter work location"
                    />
                  </label>

                  <label>
                    Start Date
                    <input
                      type="date"
                      value={item.startDate}
                      onChange={(e) =>
                        updateExperience(
                          index,
                          "startDate",
                          e.target.value
                        )
                      }
                      required
                    />
                  </label>

                  <label>
                    End Date
                    <input
                      type="date"
                      value={item.endDate}
                      disabled={item.currentlyWorking}
                      onChange={(e) =>
                        updateExperience(
                          index,
                          "endDate",
                          e.target.value
                        )
                      }
                    />
                  </label>

                  <label className="profile-checkbox-label profile-full-width">
                    <input
                      type="checkbox"
                      checked={item.currentlyWorking}
                      onChange={(e) =>
                        updateExperience(
                          index,
                          "currentlyWorking",
                          e.target.checked
                        )
                      }
                    />
                    I currently work here
                  </label>

                  <label className="profile-full-width">
                    Job Description
                    <textarea
                      rows="3"
                      value={item.description}
                      onChange={(e) =>
                        updateExperience(
                          index,
                          "description",
                          e.target.value
                        )
                      }
                      placeholder="Describe your responsibilities and achievements..."
                    />
                  </label>
                </div>
              </div>
            ))}
          </section>

          {/* Resume */}
          <section className="profile-card">
            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <FileText size={21} />
              </div>

              <div>
                <h3>Resume</h3>
                <p>
                  Upload your latest resume in PDF format.
                  Maximum 5 MB.
                </p>
              </div>
            </div>

            <label className="profile-resume-upload">
              <Upload size={25} />
              <span>Choose Resume PDF</span>
              <small>Click to select a file</small>

              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleResumeChange}
              />
            </label>

            {/* Uploading status */}
            {uploadingResume && (
              <p className="profile-upload-status">
                Uploading resume...
              </p>
            )}

            {/* Selected filename */}
            {resume && (
              <div className="profile-resume-file">
                <FileText size={19} />

                <span>{resume.name}</span>

                <button
                  type="button"
                  onClick={handleDeleteResume}
                  disabled={uploadingResume}
                  aria-label="Delete uploaded resume"
                >
                  <X size={17} />
                </button>
              </div>
            )}

            {/* Previously saved resume */}
            {!resume && resumeUrl && (
              <div className="profile-resume-file">
                <FileText size={19} />

                <span>Resume uploaded successfully</span>

                {/* View Resume Button */}
                <button
                  type="button"
                  onClick={handleViewResume}
                  disabled={viewingResume}
                >
                  {viewingResume ? "Opening..." : "View Resume"}
                </button>

                {/* Delete Resume Button */}
                <button
                  type="button"
                  onClick={handleDeleteResume}
                  aria-label="Delete saved resume"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            )}
          </section>

          {/* Professional Links */}
          <section className="profile-card">
            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <Globe size={21} />
              </div>

              <div>
                <h3>Professional Links</h3>
                <p>
                  Add your website and professional profiles.
                </p>
              </div>
            </div>

            <div className="profile-grid">
              <label>
                Personal Website
                <div className="profile-input-with-icon">
                  <Globe size={18} />

                  <input
                    type="url"
                    name="website"
                    value={profile.website || ""}
                    onChange={handleChange}
                    placeholder="https://yourwebsite.com"
                  />
                </div>
              </label>

              <label>
                GitHub
                <div className="profile-input-with-icon">
                  <GitBranch size={18} />

                  <input
                    type="url"
                    name="github"
                    value={profile.github || ""}
                    onChange={handleChange}
                    placeholder="https://github.com/username"
                  />
                </div>
              </label>

              <label className="profile-full-width">
                LinkedIn
                <div className="profile-input-with-icon">
                  <Link size={18} />

                  <input
                    type="url"
                    name="linkedin"
                    value={profile.linkedin || ""}
                    onChange={handleChange}
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>
              </label>
            </div>
          </section>

          {/* Skills */}
          <section className="profile-card">
            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <BriefcaseBusiness size={21} />
              </div>

              <div>
                <h3>Skills</h3>
                <p>
                  Add skills that describe your expertise.
                </p>
              </div>
            </div>

            <div className="profile-skill-input">
              <input
                value={skillInput}
                onChange={(e) =>
                  setSkillInput(e.target.value)
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Example: React, Node.js, PostgreSQL"
              />

              <button
                type="button"
                onClick={addSkill}
              >
                <Plus size={17} />
                Add Skill
              </button>
            </div>

            <div className="profile-skills-list">
              {skills.map((skill, index) => (
                <span
                  className="profile-skill-tag"
                  key={`${skill}-${index}`}
                >
                  {skill}

                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          </section>

          {/* Save Changes */}
          <div className="profile-submit-area">
            <button
              type="submit"
              className="profile-save-button"
              disabled={saving || uploadingResume}
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>

        </form>
      )}
    </div>
  );
}

export default Profile;
