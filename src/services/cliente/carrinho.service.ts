import { api } from "../api";

export const carrinhoService = {
  get() {
    return api.get("/carrinho");
  },
  addItem(payload: Record<string, any>) {
    return api.post("/carrinho/item", payload);
  },
  updateItem(itemId: number | string, payload: Record<string, any>) {
    return api.patch(`/carrinho/item/${itemId}`, payload);
  },
  removeItem(itemId: number | string) {
    return api.delete(`/carrinho/item/${itemId}`);
  },
};