import api from "./api";

export const getColleges = async () => {
  const response = await api.get("/colleges/list.php");
  return response.data;
};

export const getCollege = async (id) => {
  const response = await api.get("/colleges/details.php", {
    params: { id },
  });
  return response.data;
};

export const createCollege = async (collegeData) => {
  const response = await api.post("/colleges/create.php", collegeData);
  return response.data;
};

export const updateCollege = async (collegeData) => {
  const response = await api.put("/colleges/update.php", collegeData);
  return response.data;
};

export const deleteCollege = async (id) => {
  const response = await api.delete("/colleges/delete.php", {
    data: { id },
  });
  return response.data;
};
