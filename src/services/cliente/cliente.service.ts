import { api } from "../api";

export const clienteService = {
  register(payload: Record<string, any>) {
    return api.post("/clientes/register", payload);
  },
  getMe() {
    return api.get("/clientes/me");
  },
  updateMe(payload: Record<string, any>) {
    return api.put("/clientes/me", payload);
  },
  updateMyPassword(payload: Record<string, any>) {
    return api.put("/clientes/me/senha", payload);
  },
};