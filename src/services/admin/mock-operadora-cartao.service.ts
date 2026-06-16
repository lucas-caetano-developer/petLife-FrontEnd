import { api } from "../api";

export const mockOperadoraCartaoService = {
  list() {
    return api.get("/mock-operadora-cartoes");
  },
  getById(mockOperadoraCartaoId: number | string) {
    return api.get(`/mock-operadora-cartoes/${mockOperadoraCartaoId}`);
  },
  create(payload: Record<string, any>) {
    return api.post("/mock-operadora-cartoes", payload);
  },
  update(mockOperadoraCartaoId: number | string, payload: Record<string, any>) {
    return api.put(`/mock-operadora-cartoes/${mockOperadoraCartaoId}`, payload);
  },
  remove(mockOperadoraCartaoId: number | string) {
    return api.delete(`/mock-operadora-cartoes/${mockOperadoraCartaoId}`);
  },
};