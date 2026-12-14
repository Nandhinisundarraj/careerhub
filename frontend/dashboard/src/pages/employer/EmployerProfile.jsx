
import { useEffect, useState, useCallback } from "react";
import {
  UserRound,
  Building2,
  Globe,
  MapPin,
  Phone,
  Mail,
  Pencil,
  Save,
  X,
  RotateCcw,
} from "lucide-react";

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

  const [originalData, setOriginalData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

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
        setError("");

        const response = await getEmployerProfile();
        const employer = response.employer;

        const profileData = {
          name: employer.name || "",
          email: employer.email || "",
          phone: employer.phone || "",
          location: employer.location || "",
          website: employer.website || "",
          bio: employer.bio || "",
          companyName: employer.company?.name || "",
        };

        setFormData(profileData);
        setOriginalData(profileData);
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

  // Enable editing
  const handleEdit = () => {
    setOriginalData({ ...formData });
    setIsEditing(true);
    setError("");
    setToast("");
  };

  // Cancel editing
  const handleCancel = () => {
    if (originalData) {
      setFormData({ ...originalData });
    }

    setIsEditing(false);
    setError("");
    setToast("");
  };

  // Save employer profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setToast("");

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

      const updatedData = {
        name: employer.name || "",
        email: employer.email || formData.email,
        phone: employer.phone || "",
        location: employer.location || "",
        website: employer.website || "",
        bio: employer.bio || "",
        companyName: employer.company?.name || "",
      };

      setFormData(updatedData);
      setOriginalData(updatedData);
      setIsEditing(false);

      setToast(
        response.message ||
          "Company profile updated successfully!"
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
    return (
      <div className="profile-loading">
        Loading company profile...
      </div>
    );
  }

  return (
    <div className="employer-profile">

      <Toast
        message={toast}
        type="success"
        onClose={closeToast}
      />

      {/* Header */}
      <div className="employer-profile-header">
        <div>
          <h2>Company Profile</h2>
          <p>
            Manage your personal and company information.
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
              disabled={saving}
            >
              <RotateCcw size={16} />
              Cancel
            </button>

            <button
              type="submit"
              form="employer-profile-form"
              className="profile-save-button"
              disabled={saving}
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="profile-error-message" role="alert">
          {error}
        </div>
      )}

      <form
        id="employer-profile-form"
        className="employer-profile-form"
        onSubmit={handleSubmit}
      >
        <fieldset
          disabled={!isEditing || saving}
          className={`profile-fieldset ${
            isEditing ? "editing" : ""
          }`}
        >

          {/* Wrapper for spacing between sections */}
          <div className="employer-profile-sections">

            {/* Employer Information */}
            <div className="profile-section">

              <div className="profile-section-heading">
                <div className="profile-section-icon">
                  <UserRound size={21} />
                </div>

                <div>
                  <h3>Employer Information</h3>
                  <p>
                    Your contact and personal details.
                  </p>
                </div>
              </div>

              <div className="profile-form-grid">

                {/* Full Name */}
                <div className="profile-field">
                  <label htmlFor="employer-name">
                    Full Name *
                  </label>

                  <div className="profile-input-with-icon">
                    <UserRound size={18} />

                    <input
                      id="employer-name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="profile-field">
                  <label htmlFor="employer-email">
                    Email Address
                  </label>

                  <div className="profile-input-with-icon">
                    <Mail size={18} />

                    <input
                      id="employer-email"
                      type="email"
                      value={formData.email}
                      readOnly
                    />
                  </div>

                  <small>
                    Email address cannot be changed here.
                  </small>
                </div>

                {/* Phone */}
                <div className="profile-field">
                  <label htmlFor="employer-phone">
                    Phone Number
                  </label>

                  <div className="profile-input-with-icon">
                    <Phone size={18} />

                    <input
                      id="employer-phone"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                    />
                  </div>
                </div>

                {/* Location */}
                <div className="profile-field">
                  <label htmlFor="employer-location">
                    Location
                  </label>

                  <div className="profile-input-with-icon">
                    <MapPin size={18} />

                    <input
                      id="employer-location"
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="Enter location"
                    />
                  </div>
                </div>

              </div>
            </div>

            {/* Company Information */}
            <div className="profile-section">

              <div className="profile-section-heading">
                <div className="profile-section-icon">
                  <Building2 size={21} />
                </div>

                <div>
                  <h3>Company Information</h3>
                  <p>
                    Details about your organization.
                  </p>
                </div>
              </div>

              <div className="profile-form-grid">

                {/* Company Name */}
                <div className="profile-field profile-full-width">
                  <label htmlFor="company-name">
                    Company Name *
                  </label>

                  <div className="profile-input-with-icon">
                    <Building2 size={18} />

                    <input
                      id="company-name"
                      type="text"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      placeholder="Enter company name"
                      required
                    />
                  </div>
                </div>

                {/* Company Website */}
                <div className="profile-field profile-full-width">
                  <label htmlFor="company-website">
                    Company Website
                  </label>

                  <div className="profile-input-with-icon">
                    <Globe size={18} />

                    <input
                      id="company-website"
                      type="url"
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      placeholder="https://www.example.com"
                    />
                  </div>
                </div>

                {/* Company Description */}
                <div className="profile-field profile-full-width">
                  <label htmlFor="company-bio">
                    Company Description
                  </label>

                  <textarea
                    id="company-bio"
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Tell candidates about your company..."
                    rows="6"
                  />
                </div>

              </div>
            </div>

          </div>
        </fieldset>

        {/* Bottom Actions */}
        {isEditing && (
          <div className="profile-form-footer">

            <button
              type="button"
              className="profile-cancel-button"
              onClick={handleCancel}
              disabled={saving}
            >
              <X size={17} />
              Cancel
            </button>

            <button
              type="submit"
              className="profile-save-button"
              disabled={saving}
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

export default EmployerProfile;
