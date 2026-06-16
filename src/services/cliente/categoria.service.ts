import { api } from '../api'

export const categoriaService = {
  list() {
    return api.get('/categorias')
  },
}
