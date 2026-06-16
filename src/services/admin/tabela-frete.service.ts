import { api } from "../api";

export const tabelaFreteAdminService = {
  list() {
    return api.get("/fretes");
  },
  getById(id: number | string) {
    return api.get(`/fretes/${id}`);
  },
  create(payload: Record<string, any>) {
    return api.post("/fretes", payload);
  },
  update(id: number | string, payload: Record<string, any>) {
    return api.put(`/fretes/${id}`, payload);
  },
  remove(id: number | string) {
    return api.delete(`/fretes/${id}`);
  },
};