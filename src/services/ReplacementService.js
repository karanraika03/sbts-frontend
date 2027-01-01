import http from "../api/http";

export const createProductPlacement = async (payload) => {
  const response = await http.post(
    "/api/ProductPlacement/create",
    payload
  );

  return response.data;
};



// GET Product Replacement List
export const getProductPlacementList = async (params = {}) => {
  const response = await http.get("/api/ProductPlacement/list", {
    params: {
      pageSize: params.pageSize ?? 1000,
      pageNumber: params.pageNumber ?? 1,
      searchKey: params.searchKey ?? "",
    },
  });

  return response.data;
};



export const getProductPlacementDetail = async (id) => {
  const response = await http.get(`/api/ProductPlacement/detail/${id}`);
  return response.data;
};



export const updateProductPlacement = async (payload) => {
  const response = await http.put(
    "/api/ProductPlacement/update",
    payload
  );

  return response.data;
};


export const deleteProductPlacement = async (id) => {
  const response = await http.delete(`/api/ProductPlacement/delete/${id}`);
  return response.data;
};