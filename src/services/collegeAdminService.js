import api from "./api";

export const getCollegeAdmins = async () => {
  const response = await api.get("/college-admins/list.php");
  return response.data;
};

export const createCollegeAdmin = async (adminData) => {
  const response = await api.post("/college-admins/create.php", adminData);
  return response.data;
};

export const getCollegeAdminDetails = async (id) => {
  const response = await api.get(
      `/college-admins/details.php?id=${id}`
        );

          return response.data;
          };

export const updateCollegeAdmin = async (adminData) => {
  const response = await api.put(
      "/college-admins/update.php",
          adminData
            );

              return response.data;
              };
