import api from "./api";

export const getPlacementOfficers = async (params = {}) => {
  const response = await api.get("/placement-officers/list.php", { params });
  return response.data;
};

export const createPlacementOfficer = async (data) => {
  const response = await api.post("/placement-officers/create.php", data);
  return response.data;
};

export const getPlacementOfficerDetails = async (id) => {
  const response = await api.get("/placement-officers/details.php", {
    params: { id },
  });
  return response.data;
};

export const updatePlacementOfficer = async (data) => {
  const response = await api.put("/placement-officers/update.php", data);
  return response.data;
};
