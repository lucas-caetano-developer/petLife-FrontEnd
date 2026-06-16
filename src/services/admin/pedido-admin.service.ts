import { api } from "../api";

export const pedidoAdminService = {
  listAll() {
    return api.get("/pedidos/admin");
  },
  getById(id: number | string) {
    return api.get(`/pedidos/admin/${id}`);
  },
  updateStatus(id: number | string, payload: Record<string, any>) {
    return api.patch(`/pedidos/admin/${id}/status`, payload);
  },
};