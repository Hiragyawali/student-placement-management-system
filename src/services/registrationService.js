
import api from "./api";

export const getRegistrationColleges = async () => {
  const response = await api.get("/colleges/registration-list.php");
  return response.data;
};

export const registerStudent = async (data) => {
  const response = await api.post("/auth/register.php", data);
  return response.data;
};
