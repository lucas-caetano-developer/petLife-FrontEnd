const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export const assetsHelper = {
  getProdutoImage(filename?: string | null): string {
    if (!filename) return '/img/produto-sem-foto.png'
    return `${BASE_URL}/assets/produtos/${filename}`
  },

  getCategoriaImage(filename?: string | null): string {
    if (!filename) return '/img/categoria-sem-foto.png'
    return `${BASE_URL}/assets/categorias/${filename}`
  },
}
