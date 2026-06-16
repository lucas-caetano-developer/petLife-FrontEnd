import { api } from "../api";

export const fornecedorService = {
  list() {
    return api.get("/fornecedores");
  },
  getById(id: number | string) {
    return api.get(`/fornecedores/${id}`);
  },
  create(payload: Record<string, any>) {
    return api.post("/fornecedores", payload);
  },
  update(id: number | string, payload: Record<string, any>) {
    return api.put(`/fornecedores/${id}`, payload);
  },
  remove(id: number | string) {
    return api.delete(`/fornecedores/${id}`);
  },
};