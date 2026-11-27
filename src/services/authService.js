import api from "./api";

export const loginUser = async (credentials) => {
  const response = await api.post("/auth/login.php", credentials);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get("/auth/me.php");
  return response.data;
};

export const logoutUser = async () => {
  const response = await api.post("/auth/logout.php");
  return response.data;
};
