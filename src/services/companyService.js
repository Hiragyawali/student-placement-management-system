import api from "./api";

export const getCompanies = async (params = {}) => {
  const response = await api.get("/companies/list.php", { params });
  return response.data;
};

export const createCompany = async (data) => {
  const response = await api.post("/companies/create.php", data);
  return response.data;
};

export const getCompanyDetails = async (id) => {
  const response = await api.get("/companies/details.php", {
    params: { id },
  });
  return response.data;
};

export const updateCompany = async (data) => {
  const response = await api.put("/companies/update.php", data);
  return response.data;
};
