import { api } from "../api";

export const checkoutService = {
  processar(payload: Record<string, any>) {
    return api.post("/checkout", payload);
  },
};