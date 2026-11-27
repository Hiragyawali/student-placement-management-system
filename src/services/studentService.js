
import api from "./api";

// Get students with search, filters and pagination
export const getStudents = async (params = {}) => {
  const response = await api.get("/students/list.php", {
    params,
  });

  return response.data;
};

// Add a new student
export const createStudent = async (studentData) => {
  const response = await api.post("/students/create.php", studentData);

  return response.data;
};

// Get individual student details
export const getStudentDetails = async (id) => {
  const response = await api.get("/students/details.php", {
    params: { id },
  });

  return response.data;
};

// Update student information
export const updateStudent = async (studentData) => {
  const response = await api.put("/students/update.php", studentData);

  return response.data;
};
