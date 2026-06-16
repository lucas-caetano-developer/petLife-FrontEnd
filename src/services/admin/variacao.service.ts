import { api } from "../api";

export const variacaoService = {
  getDadosProdutoParaEstoque(produtoId: number | string) {
    return api.get(`/variacoes/produto/${produtoId}`); 
  },
};