import { api } from "../api";

export const clienteAdminService = {
  search(filters: Record<string, any> = {}) {
    return api.get("/clientes", { params: filters });
  },
  getById(clienteId: number | string) {
    return api.get(`/clientes/${clienteId}`);
  },
  activate(clienteId: number | string) {
    return api.patch(`/clientes/${clienteId}/ativar`);
  },
  inactivate(clienteId: number | string) {
    return api.patch(`/clientes/${clienteId}/inativar`);
  },
};