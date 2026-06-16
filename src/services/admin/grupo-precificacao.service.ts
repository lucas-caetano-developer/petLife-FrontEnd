import { api } from "../api";

export const grupoPrecificacaoService = {
  list() {
    return api.get("/grupos-precificacao");
  },
  getById(id: number | string) {
    return api.get(`/grupos-precificacao/${id}`);
  },
  create(payload: Record<string, any>) {
    return api.post("/grupos-precificacao", payload);
  },
  update(id: number | string, payload: Record<string, any>) {
    return api.put(`/grupos-precificacao/${id}`, payload);
  },
  remove(id: number | string) {
    return api.delete(`/grupos-precificacao/${id}`);
  },
};