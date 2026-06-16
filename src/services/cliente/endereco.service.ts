import { api } from "../api";

export const enderecoService = {
  list() {
    return api.get("/enderecos");
  },
  create(payload: Record<string, any>) {
    return api.post("/enderecos", payload);
  },
  update(enderecoId: number | string, payload: Record<string, any>) {
    return api.put(`/enderecos/${enderecoId}`, payload);
  },
  remove(enderecoId: number | string) {
    return api.delete(`/enderecos/${enderecoId}`);
  },
};