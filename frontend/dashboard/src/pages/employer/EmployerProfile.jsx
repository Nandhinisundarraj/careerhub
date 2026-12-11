
import { useEffect, useState, useCallback } from "react";

import {
  getEmployerProfile,
  updateEmployerProfile,
} from "../../api/employerApi";

import Toast from "../../components/common/Toast";
import "./Employer.css";

function EmployerProfile() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    website: "",
    bio: "",
    companyName: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const closeToast = useCallback(() => {
    setToast("");
  }, []);

  // Fetch employer profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);

        const response = await getEmployerProfile();
        const employer = response.employer;

        setFormData({
          name: employer.name || "",
          email: employer.email || "",
          phone: employer.phone || "",
          location: employer.location || "",
          website: employer.website || "",
          bio: employer.bio || "",
          companyName: employer.company?.name || "",
        });
      } catch (err) {
        console.error("Fetch profile error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load company profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Update profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    try {
      setSaving(true);

      const profileData = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        location: formData.location.trim(),
        website: formData.website.trim(),
        bio: formData.bio.trim(),
        companyName: formData.companyName.trim(),
      };

      const response = await updateEmployerProfile(profileData);

      const employer = response.employer;

      setFormData((previous) => ({
        ...previous,
        name: employer.name || "",
        email: employer.email || previous.email,
        phone: employer.phone || "",
        location: employer.location || "",
        website: employer.website || "",
        bio: employer.bio || "",
        companyName: employer.company?.name || "",
      }));

      setToast(
        response.message || "Company profile updated successfully!"
      );
    } catch (err) {
      console.error("Update profile error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update company profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="profile-loading">Loading company profile...</div>;
  }

  return (
    <div className="employer-profile">
      <Toast
        message={toast}
        type="success"
        onClose={closeToast}
      />

      <div className="employer-profile-header">
        <div>
          <h2>Company Profile</h2>
          <p>Manage your personal and company information.</p>
        </div>
      </div>

      <form
        className="employer-profile-form"
        onSubmit={handleSubmit}
      >
        {/* Employer Information */}
        <div className="profile-section">
          <div className="profile-section-heading">
            <h3>Employer Information</h3>
            <p>Your contact and personal details.</p>
          </div>

          <div className="profile-form-grid">
            <div className="profile-field">
              <label>Full Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="profile-field">
              <label>Email Address</label>
              <input
                type="email"
                value={formData.email}
                disabled
              />
              <small>Email address cannot be changed here.</small>
            </div>

            <div className="profile-field">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
              />
            </div>

            <div className="profile-field">
              <label>Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Chennai, India"
              />
            </div>
          </div>
        </div>

        {/* Company Information */}
        <div className="profile-section">
          <div className="profile-section-heading">
            <h3>Company Information</h3>
            <p>Details about your organization.</p>
          </div>

          <div className="profile-field">
            <label>Company Name *</label>
            <input
              type="text"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              placeholder="Enter company name"
              required
            />
          </div>

          <div className="profile-field">
            <label>Company Website</label>
            <input
              type="url"
              name="website"
              value={formData.website}
              onChange={handleChange}
              placeholder="https://www.example.com"
            />
          </div>

          <div className="profile-field">
            <label>Company Description</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Tell candidates about your company..."
              rows="5"
            />
          </div>
        </div>

        {error && (
          <div className="profile-error">
            {error}
          </div>
        )}

        <div className="profile-form-footer">
          <button
            type="submit"
            className="profile-save-button"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EmployerProfile;
