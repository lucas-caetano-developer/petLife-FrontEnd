<template>
  <div class="home-wrapper">
    <div class="banner" aria-hidden="true"></div>

    <div class="home-content">
      <section class="category-section">
        <header class="category-head">
          <h2 class="fw-semibold size-24 primary-100">Categorias</h2>

          <div class="category-controls">
            <button class="control-btn" @click="scrollCategories(-1)">
              <img src="/src/assets/icons/arrow-left-primary.svg" alt="Anterior" />
            </button>
            <button class="control-btn" @click="scrollCategories(1)">
              <img src="/src/assets/icons/arrow-right-primary.svg" alt="Próximo" />
            </button>
          </div>
        </header>

        <div class="category-list" ref="categoryListRef">
          <p v-if="loadingCategorias" class="size-14 neutral-80">Carregando categorias...</p>
          <p v-else-if="categorias.length === 0" class="size-14 neutral-80">
            Nenhuma categoria encontrada.
          </p>

          <button
            v-else
            v-for="categoria in categorias"
            :key="categoria.id"
            type="button"
            class="category-item"
            :title="categoria.nome"
            @click="irParaCategoria(categoria.id)"
          >
            <div class="category-image-wrapper">
              <img
                :src="
                  categoria.imagemUrlCompleta ||
                  categoria.urlImagem ||
                  '/src/assets/img/categories/category-placeholder.png'
                "
                :alt="categoria.nome"
                class="category-icon"
                @error="tratarErroImagemCategoria"
              />
            </div>
            <span class="fw-medium size-14 neutral-100">{{ categoria.nome }}</span>
          </button>
        </div>
      </section>

      <section class="products-section">
        <header class="products-head">
          <h2 class="fw-semibold size-24 primary-100">Mais Bem Avaliados (Últimos 90 dias)</h2>

          <div class="products-controls">
            <button class="control-btn" @click="scrollProducts(-1)">
              <img src="/src/assets/icons/arrow-left-primary.svg" alt="Anterior" />
            </button>
            <button class="control-btn" @click="scrollProducts(1)">
              <img src="/src/assets/icons/arrow-right-primary.svg" alt="Próximo" />
            </button>
          </div>
        </header>

        <div class="products-list" ref="productsListRef">
          <p v-if="loadingProdutos" class="size-14 neutral-80">Carregando produtos...</p>
          <p v-else-if="produtosAvaliados.length === 0" class="size-14 neutral-80">
            Nenhum produto avaliado encontrado.
          </p>

          <article
            v-else
            v-for="produto in produtosAvaliados"
            :key="produto.produtoId || produto.id"
            class="product-item"
            @click="irParaProduto(produto.produtoId || produto.id)"
          >
            <div
              class="product-image-wrapper"
              @click="irParaProduto(produto.produtoId || produto.id)"
            >
              <img
                :src="obterImagemProduto(produto.urlImagem || produto.imagemUrlCompleta)"
                :alt="produto.nomeProduto || produto.nome"
                class="product-image"
                @error="tratarErroImagemProduto"
              />
            </div>

            <div class="product-info" @click="irParaProduto(produto.produtoId || produto.id)">
              <h3
                class="fw-semibold size-16 neutral-100 product-title"
                :title="produto.nomeProduto || produto.nome"
              >
                {{ produto.nomeProduto || produto.nome }}
              </h3>

              <div class="rating-box mt-1">
                <span
                  class="fw-bold size-18 warning"
                  style="display: flex; align-items: center; gap: 4px"
                >
                  ⭐
                  {{
                    (
                      produto.mediaAvaliacoes ??
                      produto.avaliacoesResumo?.mediaGeral ??
                      5.0
                    ).toFixed(1)
                  }}
                </span>
                <span class="fw-regular size-12 neutral-60">
                  ({{ produto.totalAvaliacoes ?? produto.avaliacoesResumo?.totalAvaliacoes ?? 0 }}
                  avaliações)
                </span>
              </div>
            </div>

            <button
              type="button"
              class="btn btn--md btn--primary btn-add-cart"
              :disabled="loadingCart[produto.produtoId || produto.id]"
              @click.stop="adicionarAoCarrinho(produto.produtoId || produto.id)"
            >
              {{
                loadingCart[produto.produtoId || produto.id]
                  ? 'Adicionando...'
                  : 'Adicionar ao carrinho'
              }}
            </button>
          </article>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import { CategoriaController } from '@/controllers/cliente/categoria.controller.ts'
import { AvaliacaoController } from '@/controllers/cliente/avaliacao.controller.ts'
import { assetsHelper } from '@/utils/assets.ts'

const router = useRouter()

const loadingCategorias = ref(true)
const loadingProdutos = ref(true)

const categorias = ref<any[]>([])
const produtosAvaliados = ref<any[]>([])
const loadingCart = ref<Record<string, boolean>>({})

const categoryListRef = ref<HTMLElement | null>(null)
const productsListRef = ref<HTMLElement | null>(null)

onMounted(async () => {
  await Promise.all([carregarCategorias(), carregarProdutosAvaliados()])
})

const carregarCategorias = async () => {
  loadingCategorias.value = true
  try {
    const result = await CategoriaController.list()
    const data = result.data || result || []
    if (Array.isArray(data)) {
      categorias.value = data
    }
  } catch (error) {
    console.error('Erro ao carregar categorias:', error)
  } finally {
    loadingCategorias.value = false
  }
}

const carregarProdutosAvaliados = async () => {
  loadingProdutos.value = true
  try {
    const result = await AvaliacaoController.listarMelhores()
    const data = result.data || result || []
    if (Array.isArray(data)) {
      produtosAvaliados.value = data
    }
  } catch (error) {
    console.error('Erro ao carregar produtos mais bem avaliados:', error)
  } finally {
    loadingProdutos.value = false
  }
}

const scrollCategories = (direction: number) => {
  if (categoryListRef.value) {
    categoryListRef.value.scrollBy({ left: direction * 220, behavior: 'smooth' })
  }
}

const scrollProducts = (direction: number) => {
  if (productsListRef.value) {
    productsListRef.value.scrollBy({ left: direction * 320, behavior: 'smooth' })
  }
}

const obterImagemProduto = (url: string) => {
  if (url) return assetsHelper.getProdutoImage(url)
  return '/src/assets/img/products/product-placeholder.png'
}

const tratarErroImagemCategoria = (event: Event) => {
  const img = event.target as HTMLImageElement
  const fallback = '/src/assets/img/categories/category-placeholder.png'

  if (!img.src.includes('category-placeholder.png')) {
    img.src = fallback
  }
}

const tratarErroImagemProduto = (event: Event) => {
  const img = event.target as HTMLImageElement
  const fallback = '/src/assets/img/products/product-placeholder.png'

  if (!img.src.includes('product-placeholder.png')) {
    img.src = fallback
  }
}

const adicionarAoCarrinho = async (produtoId: number) => {
  loadingCart.value[produtoId] = true

  try {
    irParaProduto(produtoId)
  } catch (error) {
    console.error(error)
  } finally {
    loadingCart.value[produtoId] = false
  }
}

const irParaProduto = (id: number) => {
  if (!id) return
  router.push({ name: 'produto-detalhes', params: { id } })
}

const irParaCategoria = (id: number) => {
  if (!id) return
  router.push({ name: 'loja', query: { categoriaId: id.toString() } })
}
</script>

<style scoped>
/* ==========================================
   WRAPPER GLOBAL E BANNER
========================================== */
.home-wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;
}

.banner {
  width: 100%;
  max-width: 1920px;
  margin: 0 auto;
  aspect-ratio: 1366 / 481;
  background-image: url('/src/assets/img/banner-home.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  display: block;
}

/* ==========================================
   CONTEÚDO PRINCIPAL
========================================== */
.home-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 40px 60px;
  gap: 60px;
  max-width: 1440px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

@media (max-width: 768px) {
  .home-content {
    padding: 24px 16px;
    gap: 40px;
  }
}

/* ==========================================
   SEÇÃO CATEGORIAS
========================================== */
.category-section {
  width: 100%;
  display: flex;
  flex-direction: column;
}

.category-head {
  width: 100%;
  height: 34px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 33px;
}

.category-controls {
  width: 76px;
  height: 32px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
}

.control-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid var(--primary-100);
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.2s;
}

.control-btn:hover {
  background-color: var(--hoover-campo);
}

.category-list {
  width: 100%;
  display: flex;
  flex-direction: row;
  gap: 24px;
  overflow-x: auto;
  scroll-behavior: smooth;
  scrollbar-width: none;
  padding-bottom: 12px;
}
.category-list::-webkit-scrollbar {
  display: none;
}

.category-item {
  min-width: 172px;
  width: 172px;
  display: flex;
  flex-direction: column;
  align-items: center;
  border: hidden;
  background-color: transparent;
  gap: 8px;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.category-item:hover {
  transform: translateY(-5px);
}

.category-image-wrapper {
  width: 172px;
  height: 172px;
  padding: 12px;
  gap: 10px;
  border: 1px solid var(--secondary-40);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--white);
  box-sizing: border-box;
}

.category-icon {
  width: 113px;
  height: 113px;
  object-fit: contain;
}

/* ==========================================
   SEÇÃO PRODUTOS BEM AVALIADOS
========================================== */
.products-section {
  width: 100%;
  display: flex;
  flex-direction: column;
}

.products-head {
  width: 100%;
  height: 34px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.products-controls {
  width: 76px;
  height: 32px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
}

.products-list {
  width: 100%;
  display: flex;
  flex-direction: row;
  gap: 24px;
  overflow-x: auto;
  scroll-behavior: smooth;
  scrollbar-width: none;
  padding-bottom: 12px;
}
.products-list::-webkit-scrollbar {
  display: none;
}

.product-item {
  min-width: 287px;
  width: 287px;
  display: flex;
  flex-direction: column;
  padding: 24px;
  gap: 16px;
  border-radius: 24px;
  border: 1px solid var(--secondary-40);
  background-color: var(--white);
  box-sizing: border-box;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
  cursor: pointer;
}

.product-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05);
}

.product-image-wrapper {
  width: 100%;
  display: flex;
  justify-content: center;
}

.product-image {
  width: 239px;
  height: 239px;
  object-fit: contain;
}

.product-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  flex: 1;
}

.product-title {
  margin: 0;
  line-height: 1.2;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rating-box {
  display: flex;
  align-items: center;
  gap: 8px;
}

.product-item .btn {
  width: 100%;
  margin-top: auto;
}

/* Utilitários */
.mt-1 {
  margin-top: 4px;
}
.warning {
  color: var(--warning, #d97706);
}
</style>
