import { api } from "../api";

export const categoriaAdminService = {
  list() {
    return api.get("/categorias");
  },
  getById(id: number | string) {
    return api.get(`/categorias/${id}`);
  },
  uploadImagem(file: File) {
    const formData = new FormData();
    formData.append("imagem", file);
    return api.post("/categorias/upload", formData);
  },
  create(payload: Record<string, any>) {
    return api.post("/categorias", payload);
  },
  update(id: number | string, payload: Record<string, any>) {
    return api.put(`/categorias/${id}`, payload);
  },
  remove(id: number | string) {
    return api.delete(`/categorias/${id}`);
  },
};