<template>
  <div class="store-page-container">
    <header class="page-header">
      <h1 class="fw-semibold size-24 primary-100">Loja</h1>
      <p class="fw-regular size-14 neutral-80">
        Encontre os melhores produtos para o seu pet e os melhores preços para você aqui.
      </p>
    </header>

    <div
      v-if="termoBusca || categoriasSelecionadas.length > 0 || tipoPetSelecionado"
      class="search-results-header"
    >
      <span class="fw-semibold size-16 neutral-100">
        Exibindo resultados filtrados
        <span v-if="termoBusca" class="primary-100"> para "{{ termoBusca }}"</span>
        <span v-if="categoriasSelecionadas.length > 0" class="primary-100">
          em "{{ nomesCategoriasSelecionadas }}"</span
        >
        <span v-if="tipoPetSelecionado && tipoPetSelecionado !== 'AMBOS'" class="primary-100">
          para "{{ labelTipoPetSelecionado }}"</span
        >
      </span>
      <button type="button" @click="limparPesquisa" class="btn-clear-search" title="Limpar filtros">
        <img
          src="../../assets/icons/close-primary-60.svg"
          alt="Limpar pesquisa"
          class="icon icon--sm"
        />
      </button>
    </div>

    <section class="main-sessions">
      <aside class="filter-sidebar">
        <h2 class="fw-semibold size-18 neutral-100">Filtros</h2>

        <div class="filters-group">
          <p v-if="isLoadingFiltros" class="size-14 neutral-80">Carregando filtros...</p>

          <div
            v-if="categorias.length > 0"
            class="filter-section-tamanhos"
            style="height: auto; margin-bottom: 24px"
          >
            <span class="filter-title fw-semibold size-16 neutral-100">Categorias</span>
            <div class="selection-container" style="margin-top: 12px">
              <label v-for="cat in categorias" :key="cat.id" class="checkbox-container">
                <input
                  type="checkbox"
                  class="checkbox-input"
                  :value="cat.id"
                  v-model="categoriasSelecionadas"
                />
                <span class="checkmark"></span>
                <span class="size-14 neutral-100">{{ cat.nome }}</span>
              </label>
            </div>
          </div>

          <div v-if="tiposPet.length > 0" class="filter-section-tamanhos" style="height: auto">
            <span class="filter-title fw-semibold size-16 neutral-100">Tipo de Pet</span>
            <div class="selection-container" style="margin-top: 12px">
              <label v-for="tipo in tiposPet" :key="tipo.value" class="radio-container">
                <input
                  type="radio"
                  class="radio-input"
                  name="grupoPet"
                  :value="tipo.value"
                  :checked="tipoPetSelecionado === tipo.value"
                  @click="toggleTipoPet(tipo.value)"
                />
                <span class="radio-mark"></span>
                <span class="size-14 neutral-100">
                  {{ tipo.label }}
                </span>
              </label>
            </div>
          </div>
        </div>
      </aside>

      <div class="divider-line"></div>

      <div
        class="products-container"
        style="flex: 1; display: flex; flex-direction: column; gap: 24px"
      >
        <div class="products-grid">
          <p v-if="isLoadingProdutos" class="size-14 neutral-80">
            Buscando os melhores produtos para o seu pet...
          </p>
          <p v-else-if="estadoLoja.produtos.length === 0" class="size-14 neutral-80">
            Nenhum produto encontrado com estes filtros.
          </p>

          <article
            v-else
            v-for="produto in estadoLoja.produtos"
            :key="produto.id"
            class="product-item"
          >
            <div class="product-image-wrapper">
              <img :src="getImagemProduto(produto)" :alt="produto.nome" class="product-image" />
            </div>

            <div class="product-info">
              <h3 class="fw-semibold size-16 neutral-100">
                {{ produto.nome || 'Produto sem nome' }}
              </h3>
              <span class="fw-bold size-20 primary-100">{{
                formatarPreco(produto.precoVenda)
              }}</span>
            </div>

            <button type="button" class="btn btn--lg btn--primary" @click="verDetalhes(produto.id)">
              Ver detalhes
            </button>
          </article>
        </div>

        <footer
          class="table-pagination-wrapper"
          v-if="estadoLoja.meta.total > 0"
          style="align-self: flex-end"
        >
          <div class="pagination-container">
            <span class="fw-regular size-14 neutral-100">
              Mostrando {{ pad(estadoLoja.produtos.length) }} de {{ pad(estadoLoja.meta.total) }}
            </span>
            <div class="pagination-controls">
              <button
                type="button"
                class="page-arrow"
                :disabled="estadoLoja.filtros.page <= 1"
                @click="mudarPagina(estadoLoja.filtros.page - 1)"
              >
                &#9664;
              </button>

              <template v-for="(item, index) in paginasExibidas" :key="index">
                <span v-if="item === '...'" class="page-ellipsis neutral-60">...</span>
                <button
                  v-else
                  type="button"
                  :class="['page-num', item === estadoLoja.filtros.page ? 'page-num--active' : '']"
                  @click="mudarPagina(item)"
                >
                  {{ item }}
                </button>
              </template>

              <button
                type="button"
                class="page-arrow"
                :disabled="estadoLoja.filtros.page >= totalPaginas"
                @click="mudarPagina(estadoLoja.filtros.page + 1)"
              >
                &#9654;
              </button>
            </div>
          </div>
        </footer>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, computed, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { VitrineController } from '../../controllers/cliente/vitrine.controller.ts'
import { CategoriaController } from '../../controllers/cliente/categoria.controller.ts'
import { DominioController } from '../../controllers/shared/dominio.controller.ts'

const router = useRouter()
const route = useRoute()

const isLoadingFiltros = ref(true)
const isLoadingProdutos = ref(true)

const categorias = ref([])
const tiposPet = ref([])
const termoBusca = ref('')

const categoriasSelecionadas = ref([])
const tipoPetSelecionado = ref('')

const estadoLoja = reactive({
  filtros: {
    nome: '',
    categorias: '',
    tipoPet: '',
    page: 1,
    size: 12, 
  },
  produtos: [],
  meta: { total: 0 },
})

const carregarFiltros = async () => {
  isLoadingFiltros.value = true
  try {
    const [resCategorias, resDominios] = await Promise.all([
      CategoriaController.list(),
      DominioController.getAll(),
    ])

    if (resCategorias.success)
      categorias.value = Array.isArray(resCategorias.data) ? resCategorias.data : []
    if (resDominios.success && resDominios.data) tiposPet.value = resDominios.data.tiposPet || []
  } catch (error) {
    console.error('Erro ao carregar filtros', error)
  } finally {
    isLoadingFiltros.value = false
  }
}

const buscarProdutos = async () => {
  isLoadingProdutos.value = true
  try {
    const filtrosLimpos = {
      page: estadoLoja.filtros.page,
      size: estadoLoja.filtros.size,
    }

    if (estadoLoja.filtros.nome) {
      filtrosLimpos.nome = estadoLoja.filtros.nome
    }

    if (estadoLoja.filtros.categoriaId) {
      filtrosLimpos.categoriaId = Number(String(estadoLoja.filtros.categoriaId).split(',')[0])
    }

    if (estadoLoja.filtros.tipoPet && estadoLoja.filtros.tipoPet !== 'AMBOS') {
      filtrosLimpos.tipoPet = estadoLoja.filtros.tipoPet
    }

    const resultado = await VitrineController.listar(filtrosLimpos)

    if (resultado.success && Array.isArray(resultado.data)) {
      estadoLoja.produtos = resultado.data
      estadoLoja.meta = resultado.meta || { total: resultado.data.length }
    } else {
      estadoLoja.produtos = []
      estadoLoja.meta = { total: 0 }
    }
  } catch (error) {
    console.error('Erro ao buscar produtos', error)
    estadoLoja.produtos = []
    estadoLoja.meta = { total: 0 }
  } finally {
    isLoadingProdutos.value = false
  }
}

const totalPaginas = computed(() => {
  return Math.ceil(estadoLoja.meta.total / estadoLoja.filtros.size) || 1
})

const paginasExibidas = computed(() => {
  const total = totalPaginas.value
  const atual = estadoLoja.filtros.page
  const paginas = []

  if (total <= 5) {
    for (let i = 1; i <= total; i++) paginas.push(i)
    return paginas
  }

  paginas.push(1)

  if (atual > 3) {
    paginas.push('...')
  }

  let inicio = Math.max(2, atual - 1)
  let fim = Math.min(total - 1, atual + 1)

  if (atual <= 3) {
    fim = Math.min(total - 1, 4)
  }
  if (atual >= total - 2) {
    inicio = Math.max(2, total - 3)
  }

  for (let i = inicio; i <= fim; i++) {
    paginas.push(i)
  }

  if (atual < total - 2) {
    paginas.push('...')
  }

  paginas.push(total)

  return paginas
})

const pad = (num) => String(num).padStart(2, '0')

const mudarPagina = (novaPagina) => {
  if (novaPagina >= 1 && novaPagina <= totalPaginas.value) {
    estadoLoja.filtros.page = novaPagina
    buscarProdutos()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const nomesCategoriasSelecionadas = computed(() => {
  return categorias.value
    .filter((cat) => categoriasSelecionadas.value.includes(cat.id))
    .map((cat) => cat.nome)
    .join(', ')
})

const labelTipoPetSelecionado = computed(() => {
  const encontrado = tiposPet.value.find((t) => t.value === tipoPetSelecionado.value)
  return encontrado ? encontrado.label : ''
})

const limparPesquisa = () => {
  termoBusca.value = ''
  categoriasSelecionadas.value = []
  tipoPetSelecionado.value = ''
  estadoLoja.filtros.nome = ''
  estadoLoja.filtros.categoriaId = ''
  estadoLoja.filtros.tipoPet = ''
  estadoLoja.filtros.page = 1
  router.replace({ name: 'loja', query: {} })
}

const toggleTipoPet = (valor) => {
  if (tipoPetSelecionado.value === valor) {
    tipoPetSelecionado.value = ''
  } else {
    tipoPetSelecionado.value = valor
  }
}

const verDetalhes = (id) => {
  router.push(`/cliente/produto/${id}`)
}

const formatarPreco = (valor) => {
  if (typeof valor !== 'number') return valor
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor)
}

const getImagemProduto = (produto) => {
  return (
    produto.imagemUrlCompleta ||
    produto.urlImagem ||
    '/src/assets/img/products/product-placeholder.png'
  )
}

watch(
  [categoriasSelecionadas, tipoPetSelecionado],
  () => {
    const query = { ...route.query }

    if (categoriasSelecionadas.value.length > 0) {
      query.categoriaId = categoriasSelecionadas.value.join(',')
      estadoLoja.filtros.categoriaId = categoriasSelecionadas.value.join(',')
    } else {
      delete query.categoriaId
      estadoLoja.filtros.categoriaId = ''
    }

    if (tipoPetSelecionado.value) {
      query.tipoPet = tipoPetSelecionado.value
      estadoLoja.filtros.tipoPet = tipoPetSelecionado.value
    } else {
      delete query.tipoPet
      estadoLoja.filtros.tipoPet = ''
    }

    estadoLoja.filtros.page = 1
    router.replace({ query })
    buscarProdutos()
  },
  { deep: true },
)

watch(
  () => route.query.q,
  (novoTermo) => {
    if (termoBusca.value !== (novoTermo || '')) {
      termoBusca.value = novoTermo || ''
      estadoLoja.filtros.nome = novoTermo || ''
      estadoLoja.filtros.page = 1
      buscarProdutos()
    }
  },
)

onMounted(() => {
  termoBusca.value = route.query.q || ''
  estadoLoja.filtros.nome = route.query.q || ''

  if (route.query.categoriaId) {
    categoriasSelecionadas.value = route.query.categoriaId.split(',').map(Number)
    estadoLoja.filtros.categoriaId = categoriasSelecionadas.value.join(',')
  }

  if (route.query.tipoPet) {
    tipoPetSelecionado.value = route.query.tipoPet
    estadoLoja.filtros.tipoPet = route.query.tipoPet
  }

  carregarFiltros()
  buscarProdutos()
})
</script>

<style scoped>
.store-page-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 34px 60px;
  gap: 24px;
  margin-top: 0px;
}

.page-header {
  width: 100%;
  height: 58px;
  display: flex;
  flex-direction: column;
  align-items: baseline;
  gap: 4px;
}

.main-sessions {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: row;
  gap: 24px;
}

.filter-sidebar {
  width: 109px;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filters-group {
  display: flex;
  flex-direction: column;
  gap: 48px;
}

.filter-section-tamanhos {
  width: 109px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filter-title {
  display: inline-block;
  border-bottom: 1px solid var(--primary-100);
  padding-bottom: 4px;
  width: fit-content;
}

.selection-container {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.divider-line {
  width: 2px;
  height: 100%;
  background-color: var(--neutral-20);
}

/* Atualizado para forçar exatamente 5 colunas perfeitas e flexíveis */
.products-grid {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 24px;
}

/* Largura removida para se ajustar milimetricamente ao tamanho do grid de 5 colunas */
.product-item {
  width: 100%;
  height: 413px;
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

/* Novo estilo para o espaçador das reticências manter a harmonia visual */
.page-ellipsis {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  font-size: 14px;
  font-weight: var(--font-medium);
  user-select: none;
}

.product-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05);
}

.product-info {
  height: 52px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
}

.product-info h3 {
  margin: 0;
  line-height: 1.2;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-info span {
  line-height: 1.2;
}

.search-results-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 24px;
}

.btn-clear-search {
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  border-radius: 50%;
  transition: background-color 0.2s;
}

.btn-clear-search:hover {
  background-color: var(--neutral-20);
}

.product-image-wrapper {
  width: 100%;
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  background-color: var(--neutral-10, #f7f7f7);
  border-radius: 8px;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* ==========================================
   PAGINAÇÃO COMPARTILHADA
========================================== */
.table-pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  width: 100%;
}

.pagination-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-width: 300px;
  width: auto;
  gap: 32px;
  height: 40px;
  padding: 0 16px;
  background-color: var(--white);
  border: 1px solid var(--neutral-20);
  border-radius: 8px;
  box-sizing: border-box;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-num {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: var(--primary-100);
  cursor: pointer;
  font-family: var(--font-family-base);
  font-size: 14px;
  font-weight: var(--font-medium);
  transition: all 0.2s;
}

.page-num:hover {
  background-color: var(--hoover-campo);
}

.page-num--active {
  background-color: var(--primary-100);
  color: var(--white);
}

.page-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--primary-100);
  font-weight: bold;
}

.page-arrow:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
</style>
