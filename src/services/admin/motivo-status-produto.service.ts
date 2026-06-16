import { api } from "../api";

export const motivoStatusProdutoService = {
  list() {
    return api.get("/motivos-status");
  },
  getById(id: number | string) {
    return api.get(`/motivos-status/${id}`);
  },
  create(payload: Record<string, any>) {
    return api.post("/motivos-status", payload);
  },
  update(id: number | string, payload: Record<string, any>) {
    return api.put(`/motivos-status/${id}`, payload);
  },
  remove(id: number | string) {
    return api.delete(`/motivos-status/${id}`);
  },
};