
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
  Pencil,
  RotateCcw,
  Eye,
  Download,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import api from "../../api/axios";
import "./Profile.css";

function Profile() {
  const { user } = useAuth();

  const initialProfile = {
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    location: user?.location || "",
    headline: user?.headline || "",
    bio: user?.bio || "",
    website: user?.website || "",
    github: user?.github || "",
    linkedin: user?.linkedin || "",
  };

  const [profile, setProfile] = useState(initialProfile);
  const [education, setEducation] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [skills, setSkills] = useState(user?.skills || []);
  const [skillInput, setSkillInput] = useState("");

  const [resumes, setResumes] = useState([]);
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeFile, setResumeFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [viewingResumeId, setViewingResumeId] = useState(null);
  const [deletingResumeId, setDeletingResumeId] = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [originalData, setOriginalData] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // =====================================
  // FETCH PROFILE AND RESUMES
  // =====================================

  const fetchResumes = async () => {
    const response = await api.get("/profile/resumes");
    setResumes(response.data.resumes || []);
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const [profileResult, resumeResult] = await Promise.allSettled([
          api.get("/profile"),
          api.get("/profile/resumes"),
        ]);

        if (profileResult.status === "fulfilled") {
          const data = profileResult.value.data.profile;

          if (data) {
            const updatedProfile = {
              ...initialProfile,
              ...data,
              email: data.email || user?.email || "",
            };

            const updatedEducation = data.education || [];
            const updatedExperiences = data.experiences || [];
            const updatedSkills = data.skills || [];
            const updatedCoverLetter = data.coverLetter || "";

            setProfile(updatedProfile);
            setEducation(updatedEducation);
            setExperiences(updatedExperiences);
            setSkills(updatedSkills);
            setCoverLetter(updatedCoverLetter);

            setOriginalData({
              profile: updatedProfile,
              education: updatedEducation,
              experiences: updatedExperiences,
              skills: updatedSkills,
              coverLetter: updatedCoverLetter,
            });
          }
        } else {
          throw profileResult.reason;
        }

        if (resumeResult.status === "fulfilled") {
          setResumes(resumeResult.value.data.resumes || []);
        } else {
          console.error("Fetch resumes error:", resumeResult.reason);
          setError(
            resumeResult.reason.response?.data?.message ||
              "Profile loaded, but resumes could not be fetched."
          );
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
    // initialProfile is derived from the authenticated user.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.email]);

  // =====================================
  // EDIT PROFILE
  // =====================================

  const handleEdit = () => {
    setOriginalData({
      profile: { ...profile },
      education: [...education],
      experiences: [...experiences],
      skills: [...skills],
      coverLetter,
    });

    setMessage("");
    setError("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    if (originalData) {
      setProfile(originalData.profile);
      setEducation(originalData.education);
      setExperiences(originalData.experiences);
      setSkills(originalData.skills);
      setCoverLetter(originalData.coverLetter);
    }

    setResumeFile(null);
    setSkillInput("");
    setError("");
    setMessage("");
    setIsEditing(false);
  };

  const handleChange = (e) => {
    setProfile((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  // =====================================
  // EDUCATION
  // =====================================

  const addEducation = () => {
    setEducation((previous) => [
      ...previous,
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
    setEducation((previous) =>
      previous.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  };

  const removeEducation = (index) => {
    setEducation((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // =====================================
  // WORK EXPERIENCE
  // =====================================

  const addExperience = () => {
    setExperiences((previous) => [
      ...previous,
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
    setExperiences((previous) =>
      previous.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  };

  const removeExperience = (index) => {
    setExperiences((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // =====================================
  // SKILLS
  // =====================================

  const addSkill = () => {
    const newSkill = skillInput.trim();

    if (
      newSkill &&
      !skills.some(
        (skill) =>
          skill.toLowerCase() === newSkill.toLowerCase()
      )
    ) {
      setSkills((previous) => [...previous, newSkill]);
      setSkillInput("");
    }
  };

  const removeSkill = (skillToRemove) => {
    setSkills((previous) =>
      previous.filter((skill) => skill !== skillToRemove)
    );
  };

  // =====================================
  // UPLOAD MULTIPLE RESUMES
  // =====================================

  const handleResumeChange = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");
    setMessage("");
    setResumeFile(file);

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please upload a PDF file.");
      setResumeFile(null);
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Resume size must be less than 5 MB.");
      setResumeFile(null);
      e.target.value = "";
      return;
    }

    try {
      setUploadingResume(true);

      const formData = new FormData();
      formData.append("resume", file);

      const response = await api.post(
        "/profile/resumes",
        formData
      );

      await fetchResumes();

      setMessage(
        response.data.message || "Resume uploaded successfully."
      );

      setResumeFile(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Resume upload failed. Please try again."
      );
      setResumeFile(null);
    } finally {
      setUploadingResume(false);
      e.target.value = "";
    }
  };

  // =====================================
  // VIEW / DOWNLOAD RESUME
  // =====================================

  const handleViewResume = async (resumeId) => {
    let resumeWindow = null;

    try {
      setError("");
      setViewingResumeId(resumeId);

      // Open a tab immediately to avoid browser popup blocking.
      resumeWindow = window.open("about:blank", "_blank");

      const response = await api.get(
        `/profile/resumes/${resumeId}/view`
      );

      const viewUrl = response.data.viewUrl;

      if (!viewUrl) {
        resumeWindow?.close();
        setError("Resume URL could not be generated.");
        return;
      }

      if (resumeWindow) {
        resumeWindow.location.href = viewUrl;
      } else {
        setError(
          "Your browser blocked the new tab. Please allow pop-ups."
        );
      }
    } catch (err) {
      resumeWindow?.close();

      setError(
        err.response?.data?.message ||
          "Unable to open this resume."
      );
    } finally {
      setViewingResumeId(null);
    }
  };

  // =====================================
  // DELETE RESUME
  // =====================================

  const handleDeleteResume = async (resumeId, resumeName) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${resumeName}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");
      setDeletingResumeId(resumeId);

      const response = await api.delete(
        `/profile/resumes/${resumeId}`
      );

      setResumes((previous) =>
        previous.filter((resume) => resume.id !== resumeId)
      );

      setMessage(
        response.data.message || "Resume deleted successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete this resume."
      );
    } finally {
      setDeletingResumeId(null);
    }
  };

  // =====================================
  // SAVE PROFILE
  // =====================================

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

      setOriginalData({
        profile: { ...profile },
        education: [...education],
        experiences: [...experiences],
        skills: [...skills],
        coverLetter,
      });

      setIsEditing(false);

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

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="profile-loading">
        Loading your profile...
      </div>
    );
  }

  // =====================================
  // PROFILE UI
  // =====================================

  return (
    <div className="candidate-dashboard profile-page">
      <div className="profile-page-header">
        <div className="dashboard-heading">
          <h2>My Profile</h2>
          <p>
            Manage your personal information and professional details.
          </p>
        </div>

        {!isEditing ? (
          <button
            type="button"
            className="profile-edit-button"
            onClick={handleEdit}
          >
            <Pencil size={17} />
            Edit Profile
          </button>
        ) : (
          <div className="profile-header-actions">
            <button
              type="button"
              className="profile-cancel-button"
              onClick={handleCancel}
              disabled={saving || uploadingResume}
            >
              <RotateCcw size={16} />
              Cancel
            </button>

            <button
              type="submit"
              form="candidate-profile-form"
              className="profile-save-button"
              disabled={saving || uploadingResume}
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        )}
      </div>

      {message && (
        <div className="profile-success-message" role="status">
          {message}
        </div>
      )}

      {error && (
        <div className="profile-error-message" role="alert">
          {error}
        </div>
      )}

      <form
        id="candidate-profile-form"
        onSubmit={handleSubmit}
        className="profile-form"
      >
        <fieldset
          disabled={!isEditing}
          className={`profile-fieldset ${isEditing ? "editing" : ""}`}
        >
          {/* PERSONAL INFORMATION */}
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
                  value={profile.email || ""}
                  readOnly
                />
                <small>Email is linked to your login account.</small>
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
                  placeholder="Frontend Developer | React.js"
                />
              </label>

              <label className="profile-full-width">
                About Me
                <textarea
                  name="bio"
                  value={profile.bio || ""}
                  onChange={handleChange}
                  placeholder="Write a short introduction..."
                  rows="4"
                />
              </label>

              <label className="profile-full-width">
                Cover Letter
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Write your cover letter..."
                  rows="6"
                />
                <small>
                  This cover letter will be pre-filled when applying for jobs.
                </small>
              </label>
            </div>
          </section>

          {/* EDUCATION */}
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
              <div className="profile-repeat-item" key={item.id || index}>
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
                      value={item.institution || ""}
                      onChange={(e) =>
                        updateEducation(index, "institution", e.target.value)
                      }
                      required
                    />
                  </label>

                  <label>
                    Degree
                    <input
                      value={item.degree || ""}
                      onChange={(e) =>
                        updateEducation(index, "degree", e.target.value)
                      }
                      required
                    />
                  </label>

                  <label>
                    Field of Study
                    <input
                      value={item.fieldOfStudy || ""}
                      onChange={(e) =>
                        updateEducation(index, "fieldOfStudy", e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Grade
                    <input
                      value={item.grade || ""}
                      onChange={(e) =>
                        updateEducation(index, "grade", e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Start Year
                    <input
                      type="number"
                      value={item.startYear || ""}
                      onChange={(e) =>
                        updateEducation(index, "startYear", e.target.value)
                      }
                    />
                  </label>

                  <label>
                    End Year
                    <input
                      type="number"
                      value={item.endYear || ""}
                      onChange={(e) =>
                        updateEducation(index, "endYear", e.target.value)
                      }
                    />
                  </label>
                </div>
              </div>
            ))}
          </section>

          {/* WORK EXPERIENCE */}
          <section className="profile-card">
            <div className="profile-section-heading profile-heading-between">
              <div className="profile-heading-left">
                <div className="profile-section-icon">
                  <BriefcaseBusiness size={21} />
                </div>
                <div>
                  <h3>Work Experience</h3>
                  <p>Add your previous or current work experience.</p>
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
              <div className="profile-repeat-item" key={item.id || index}>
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
                      value={item.jobTitle || ""}
                      onChange={(e) =>
                        updateExperience(index, "jobTitle", e.target.value)
                      }
                      required
                    />
                  </label>

                  <label>
                    Company Name
                    <input
                      value={item.companyName || ""}
                      onChange={(e) =>
                        updateExperience(index, "companyName", e.target.value)
                      }
                      required
                    />
                  </label>

                  <label>
                    Employment Type
                    <select
                      value={item.employmentType || ""}
                      onChange={(e) =>
                        updateExperience(index, "employmentType", e.target.value)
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
                      value={item.location || ""}
                      onChange={(e) =>
                        updateExperience(index, "location", e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Start Date
                    <input
                      type="date"
                      value={item.startDate ? item.startDate.slice(0, 10) : ""}
                      onChange={(e) =>
                        updateExperience(index, "startDate", e.target.value)
                      }
                      required
                    />
                  </label>

                  <label>
                    End Date
                    <input
                      type="date"
                      value={item.endDate ? item.endDate.slice(0, 10) : ""}
                      disabled={item.currentlyWorking}
                      onChange={(e) =>
                        updateExperience(index, "endDate", e.target.value)
                      }
                    />
                  </label>

                  <label className="profile-checkbox-label profile-full-width">
                    <input
                      type="checkbox"
                      checked={Boolean(item.currentlyWorking)}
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
                      value={item.description || ""}
                      onChange={(e) =>
                        updateExperience(index, "description", e.target.value)
                      }
                    />
                  </label>
                </div>
              </div>
            ))}
          </section>

          {/* PROFESSIONAL LINKS */}
          <section className="profile-card">
            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <Globe size={21} />
              </div>
              <div>
                <h3>Professional Links</h3>
                <p>Add your website and professional profiles.</p>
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

          {/* SKILLS */}
          <section className="profile-card">
            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <BriefcaseBusiness size={21} />
              </div>
              <div>
                <h3>Skills</h3>
                <p>Add skills that describe your expertise.</p>
              </div>
            </div>

            <div className="profile-skill-input">
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Example: React, Node.js, PostgreSQL"
              />

              <button type="button" onClick={addSkill}>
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

          {/* MULTIPLE RESUMES */}
          <section className="profile-card profile-resumes-card">
            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <FileText size={21} />
              </div>
              <div>
                <h3>My Resumes</h3>
                <p>
                  Upload and manage multiple resumes in PDF format.
                  Maximum file size: 5 MB.
                </p>
              </div>
            </div>

            <label className="profile-resume-upload">
              <Upload size={25} />
              <span>
                {uploadingResume ? "Uploading Resume..." : "Upload New Resume"}
              </span>
              <small>Choose a PDF file from your device</small>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleResumeChange}
                disabled={uploadingResume}
              />
            </label>

            {uploadingResume && (
              <p className="profile-upload-status">
                Uploading {resumeFile?.name || "resume"}...
              </p>
            )}

            {resumes.length === 0 ? (
              <div className="profile-resume-empty">
                <FileText size={30} />
                <p>No resumes uploaded yet.</p>
                <small>Upload a PDF resume to use when applying for jobs.</small>
              </div>
            ) : (
              <div className="profile-resume-list">
                {resumes.map((resume) => (
                  <div className="profile-resume-item" key={resume.id}>
                    <div className="profile-resume-info">
                      <div className="profile-resume-icon">
                        <FileText size={21} />
                      </div>

                      <div className="profile-resume-details">
                        <strong>{resume.name}</strong>
                        <small>
                          Uploaded{" "}
                          {resume.createdAt
                            ? new Date(resume.createdAt).toLocaleDateString()
                            : "Recently"}
                        </small>
                      </div>
                    </div>

                    <div className="profile-resume-actions">
                      <button
                        type="button"
                        className="profile-resume-view-button"
                        onClick={() => handleViewResume(resume.id)}
                        disabled={viewingResumeId === resume.id}
                      >
                        <Eye size={16} />
                        {viewingResumeId === resume.id
                          ? "Opening..."
                          : "View / Download"}
                      </button>

                      {isEditing && (
                        <button
                          type="button"
                          className="profile-resume-delete-button"
                          onClick={() =>
                            handleDeleteResume(resume.id, resume.name)
                          }
                          disabled={deletingResumeId === resume.id}
                          aria-label={`Delete ${resume.name}`}
                        >
                          <Trash2 size={17} />
                          {deletingResumeId === resume.id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <p className="profile-resume-note">
              Resumes already submitted with job applications cannot be deleted.
            </p>
          </section>
        </fieldset>

        {isEditing && (
          <div className="profile-submit-area">
            <button
              type="button"
              className="profile-cancel-button"
              onClick={handleCancel}
              disabled={saving || uploadingResume}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="profile-save-button"
              disabled={saving || uploadingResume}
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

export default Profile;
