
import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  timeout: 30000,
  headers: {
    Accept: "application/json",
  },
});

async function getData(endpoint: string) {
  const response = await api.get(endpoint);

  if (!response.data.success) {
    throw new Error(
      response.data.message || "API request failed"
    );
  }

  return response.data.data;
}

export const getDashboard = () => getData("/dashboard");
export const getProducts = () => getData("/products");
export const getCompetitors = () => getData("/competitors");
export const getSales = () => getData("/sales");
export const getImages = () => getData("/images");
export const getExecution = () => getData("/execution");

export default api;
