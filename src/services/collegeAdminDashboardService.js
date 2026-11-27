import api from "./api";

export const getCollegeAdminDashboard = async () => {
  const response = await api.get("/college-admin/dashboard.php");
  return response.data;
};
