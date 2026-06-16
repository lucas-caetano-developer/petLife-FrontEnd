import { api } from "../api";

export const vitrineService = {
  listar(filters: Record<string, any> = {}) {
    return api.get("/vitrine", { params: filters });
  },

  getDetalhes(produtoId: number | string) {
    return api.get(`/vitrine/${produtoId}`);
  },
};