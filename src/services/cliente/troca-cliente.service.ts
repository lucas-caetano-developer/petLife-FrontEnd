import { api } from "../api";

export const trocaClienteService = {
  solicitar(payload: Record<string, any>) {
    return api.post("/trocas/solicitar", payload);
  },
};