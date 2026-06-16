import { api } from "../api";

export const produtoAdminService = {
  search(filters: Record<string, any> = {}) {
    return api.get(`/produtos`, { params: filters });
  },
  getById(id: number | string) {
    return api.get(`/produtos/${id}`);
  },
  uploadImagem(file: File) {
    const formData = new FormData();
    formData.append("imagem", file);
    return api.post("/produtos/upload", formData);
  },
  create(payload: Record<string, any>) {
    return api.post("/produtos", payload);
  },
  update(id: number | string, payload: Record<string, any>) {
    return api.put(`/produtos/${id}`, payload);
  },
  changeStatus(id: number | string, payload: Record<string, any>) {
    return api.patch(`/produtos/${id}/status`, payload);
  },
};