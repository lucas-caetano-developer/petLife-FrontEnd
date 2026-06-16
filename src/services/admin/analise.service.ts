import { api } from '../api'

export const analiseService = {
  comparar(params: {
    dataInicio: string
    dataFim: string
    agrupamento: 'SEMANA' | 'MES' | 'TRIMESTRE' | 'SEMESTRE' | 'ANO'
    tipo: 'PRODUTO' | 'CATEGORIA' | 'PRODUTO_POR_CATEGORIA'
    ids: string
    apenasExclusivos?: boolean
  }) {
    return api.get('/analises/comparativo', { params })
  },

  ranking(params: {
    dataInicio: string
    dataFim: string
    tipo: 'PRODUTO' | 'CATEGORIA' | 'PRODUTO_POR_CATEGORIA'
    metrica: 'QUANTIDADE' | 'FATURAMENTO'
    limite?: number
    ids?: string
    apenasExclusivos?: boolean
  }) {
    return api.get('/analises/ranking', { params })
  },

  listarProdutosParaFiltro() {
    return api.get('/filtros-admin/produtos')
  },

  listarCategoriasParaFiltro() {
    return api.get('/filtros-admin/categorias')
  },
}
