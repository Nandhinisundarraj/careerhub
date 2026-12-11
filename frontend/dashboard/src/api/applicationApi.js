
import api from "./axios";

// Apply for a job
export const applyForJob = async (jobId, applicationData) => {
  const response = await api.post(
    `/jobs/${jobId}/apply`,
    applicationData
  );

  return response.data;
};

// Get candidate's applications
export const getMyApplications = async () => {
  const response = await api.get("/applications/my");
  return response.data;
};
