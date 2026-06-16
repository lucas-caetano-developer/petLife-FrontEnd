import { api } from "../api";

export const authService = {
  loginAdmin(payload: Record<string, any>) {
    return api.post("/auth/admin/login", payload);
  },

  loginCliente(payload: Record<string, any>) {
    return api.post("/auth/cliente/login", payload);
  },
};