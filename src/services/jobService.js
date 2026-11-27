
import api from "./api";

export const createJob = async (data) => {
  const response = await api.post("/jobs/create.php", data);
  return response.data;
};

export const getJobs = async (params = {}) => {
  const response = await api.get("/jobs/list.php", { params });
  return response.data;
};

export const getJobDetails = async (id) => {
  const response = await api.get("/jobs/details.php", {
    params: { id },
  });
  return response.data;
};

export const updateJob = async (data) => {
  const response = await api.put("/jobs/update.php", data);
  return response.data;
};

// Student job listings
export const getStudentJobs = async (params = {}) => {
  const response = await api.get("/jobs/student-list.php", { params });
  return response.data;
};

export const getStudentJobDetails = async (id) => {
  const response = await api.get("/jobs/student-details.php", {
    params: { id },
  });

  return response.data;
};
