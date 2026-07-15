import apiClient from "./apiClient";

export const registerUser = async ({ username, password, profileImage }) => {
  const formData = new FormData();

  formData.append("username", username);
  formData.append("password", password);

  if (profileImage) {
    formData.append("profileImage", profileImage);
  }

  const response = await apiClient.post("/api/auth/register", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });

  return response.data;
};

export const loginUser = async ({ username, password }) => {
  const response = await apiClient.post("/api/auth/login", {
    username,
    password
  });

  return response.data;
};

export const getMe = async () => {
  const response = await apiClient.get("/api/auth/me");

  return response.data;
};

export const updateMyProfileImage = async (profileImage) => {
  const formData = new FormData();

  formData.append("profileImage", profileImage);

  const response = await apiClient.patch("/api/auth/me/image", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });

  return response.data;
};