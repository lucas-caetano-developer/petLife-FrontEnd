import { api } from "../api";

export const rankingService = {
  list() {
    return api.get("/rankings");
  },
  getById(rankingId: number | string) {
    return api.get(`/rankings/${rankingId}`);
  },
  create(payload: Record<string, any>) {
    return api.post("/rankings", payload);
  },
  update(rankingId: number | string, payload: Record<string, any>) {
    return api.put(`/rankings/${rankingId}`, payload);
  },
  remove(rankingId: number | string) {
    return api.delete(`/rankings/${rankingId}`);
  },
};