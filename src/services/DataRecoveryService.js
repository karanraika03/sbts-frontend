import http from "../api/http";

// Create Data Recovery
export const createDataRecovery = async (payload) => {
  const response = await http.post(
    "/api/SaveDataRecovery/create",
    payload
  );

  return response.data;
};

// Get Data Recovery List

export const getDataRecoveryList = async (
  pageSize = 10,
  pageNumber = 1,
  searchKey = ""
) => {
  const response = await http.get("/api/SaveDataRecovery/list", {
    params: {
      pageSize,
      pageNumber,
      searchKey,
    },
  });

  return response.data;
};


// Get Data Recovery By ID
export const getDataRecoveryById = async (id) => {
  const response = await http.get(
    `/api/SaveDataRecovery/getbyid/${id}`
  );

  return response.data;
};

// Update Data Recovery
export const updateDataRecovery = async (id, payload) => {
  const response = await http.post(
    `/api/SaveDataRecovery/update/${id}`,
    payload
  );

  return response.data;
};

// Delete Data Recovery
export const deleteDataRecovery = async (id) => {
  const response = await http.delete(
    `/api/SaveDataRecovery/delete/${id}`
  );

  return response.data;
};