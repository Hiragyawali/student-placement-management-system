
import api from "./api";

export const getStudentProfile = async () => {
  const response = await api.get("/students/profile.php");
  return response.data;
};

export const applyForJob = async (data) => {
  const response = await api.post("/applications/apply.php", data);
  return response.data;
};

export const uploadStudentCV = async (file) => {
  const formData = new FormData();
  formData.append("cv", file);

  const response = await api.post(
    "/students/upload-cv.php",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};


export const checkJobCVMatch = async (jobId) => {
  const response = await api.get("/students/job-match.php", {
      params: {
            job_id: jobId,
                },
                  });

                    return response.data;
                    };
                    
