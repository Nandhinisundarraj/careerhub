
import api from "./axios";

// Get Employer Jobs
export const getEmployerJobs = async () => {
  const response = await api.get("/jobs/employer/my-jobs");
  return response.data;
};

// Create Job
export const createJob = async (jobData) => {
  const response = await api.post("/jobs", jobData);
  return response.data;
};

// Update Job
export const updateJob = async (jobId, jobData) => {
  const response = await api.put(`/jobs/${jobId}`, jobData);
  return response.data;
};

// Update Job Status
export const updateJobStatus = async (jobId, status) => {
  const response = await api.patch(`/jobs/${jobId}/status`, { status });
  return response.data;
};

// Delete Job
export const deleteJob = async (jobId) => {
  const response = await api.delete(`/jobs/${jobId}`);
  return response.data;
};

// Get Applicants for a Job
export const getApplicants = async (jobId) => {
  const response = await api.get(`/jobs/${jobId}/applications`);
  return response.data;
};

// Get Employer Profile
export const getEmployerProfile = async () => {
  const response = await api.get("/employer/profile");
  return response.data;
};

// Update Employer Profile
export const updateEmployerProfile = async (profileData) => {
  const response = await api.put("/employer/profile", profileData);
  return response.data;
};

// Get All Applicants for Employer
export const getEmployerApplicants = async () => {
  const response = await api.get("/employer/applicants");
  return response.data;
};
//Get Applicant Profile
export const getApplicantProfile = async (applicationId) => {
  const response = await api.get(
    `/applications/${applicationId}/applicant`
  );
  return response.data;
};

//Update Applicant Status
export const updateApplicantStatus = async (applicationId, status) => {
  const response = await api.patch(
    `/applications/${applicationId}/status`,
    { status }
  );
  return response.data;
};
