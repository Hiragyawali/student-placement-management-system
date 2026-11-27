import api from "./api";

export const getCompanyRecruiters = async (params = {}) => {
  const response = await api.get("/recruiters/list.php", { params });
  return response.data;
};

export const createCompanyRecruiter = async (data) => {
  const response = await api.post("/recruiters/create.php", data);
  return response.data;
};