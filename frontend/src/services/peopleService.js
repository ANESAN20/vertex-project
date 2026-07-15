import apiClient from "./apiClient";

export const getPeople = async ({ limit = 20, cursor = null }) => {
  const params = {
    limit
  };

  if (cursor) {
    params.cursor = cursor;
  }

  const response = await apiClient.get("/api/people", {
    params
  });

  return response.data;
};

export const updatePersonImage = async ({ personId, image }) => {
  const formData = new FormData();

  formData.append("image", image);

  const response = await apiClient.patch(
    `/api/people/${personId}/image`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    }
  );

  return response.data;
};