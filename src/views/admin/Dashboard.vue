<template>
  <div class="admin-container">
    <header class="admin-header">
      <div class="header-info">
        <h1 class="fw-semibold size-24 primary-100">Análise e Rankings</h1>
        <p class="fw-regular size-14 neutral-80">
          Visualize as análises de vendas e o ranking de produtos e categorias.
        </p>
      </div>

      <div class="header-actions">
        <button
          type="button"
          class="btn btn--lg btn--white-primary border-primary btn-filtro"
          @click="abrirModalFiltro"
        >
          <img src="/src/assets/icons/filter-primary.svg" class="icon icon--sm" alt="Filtro" />
          Filtros
        </button>
      </div>
    </header>

    <div class="global-metric-toggle">
      <span class="fw-medium size-14 neutral-80">Métrica de visualização:</span>
      <div class="toggle-container">
        <button
          class="toggle-btn"
          :class="{ 'toggle-btn--active': metricaExibicao === 'QUANTIDADE' }"
          @click="mudarMetrica('QUANTIDADE')"
        >
          Quantidade Vendida
        </button>
        <button
          class="toggle-btn"
          :class="{ 'toggle-btn--active': metricaExibicao === 'FATURAMENTO' }"
          @click="mudarMetrica('FATURAMENTO')"
        >
          Faturamento (R$)
        </button>
      </div>
    </div>

    <div class="charts-grid">
      <section class="chart-section">
        <div class="chart-card">
          <header class="chart-card-header">
            <div class="chart-info">
              <h3 class="fw-semibold size-18 neutral-100">
                Comparativo de {{ filtroAtivo.tipo === 'PRODUTO' ? 'Produtos' : 'Categorias' }}
              </h3>
              <span class="size-14 neutral-60">
                Evolução agrupada por {{ filtroAtivo.agrupamento.toLowerCase() }}
              </span>
            </div>
          </header>

          <div class="chart-body">
            <div v-if="isLoadingComparativo" class="loading-state">
              <p class="size-16 neutral-80">Carregando comparativo...</p>
            </div>

            <div v-else-if="!chartComparativoConfig.datasets.length" class="empty-state">
              <p class="size-16 neutral-80">Nenhum dado encontrado para o filtro atual.</p>
              <button class="btn btn--sm btn--primary mt-2" @click="abrirModalFiltro">
                Ajustar Filtros
              </button>
            </div>

            <Line
              v-else
              :data="chartComparativoConfig"
              :options="chartOptionsLinha"
              class="chart-canvas"
            />
          </div>
        </div>
      </section>

      <section class="chart-section mt-4">
        <div class="chart-card">
          <header class="chart-card-header">
            <div class="chart-info">
              <h3 class="fw-semibold size-18 neutral-100">
                Ranking
                {{ filtroAtivo.tipo === 'PRODUTO' ? 'Top 10 Produtos' : 'Completo de Categorias' }}
              </h3>
              <span class="size-14 neutral-60"> Maiores números no período selecionado </span>
            </div>
          </header>

          <div class="chart-body" style="height: auto; min-height: 200px">
            <div v-if="isLoadingRanking" class="loading-state" style="height: 200px">
              <p class="size-16 neutral-80">Carregando ranking...</p>
            </div>

            <div
              v-else-if="respostaRankingApi.length === 0"
              class="empty-state"
              style="height: 200px"
            >
              <p class="size-16 neutral-80">Nenhum dado encontrado para gerar o ranking.</p>
            </div>

            <div v-else class="ranking-list">
              <div v-for="(item, index) in respostaRankingApi" :key="item.id" class="ranking-item">
                <div class="ranking-position">
                  <span :class="['medal', `medal-${index + 1}`]">{{ index + 1 }}º</span>
                </div>

                <div class="ranking-details">
                  <p class="fw-semibold size-14 neutral-100">{{ item.nome }}</p>
                </div>

                <div class="ranking-value">
                  <span class="fw-bold size-16 primary-100">
                    {{ formatarValorRanking(item) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>

  <div
    :class="['modal-overlay modal-overlay--right', showModalFiltro ? 'modal-overlay--open' : '']"
    @click.self="fecharModalFiltro"
  >
    <div class="modal-box modal-box--right modal-mais-largo">
      <header class="modal__header">
        <h3 class="fw-medium size-20 white">
          <img src="/src/assets/icons/filter-white.svg" alt="Filtro" class="icon icon--lg" />
          Filtros de Análise
        </h3>
        <button type="button" class="fechar-modal" @click="fecharModalFiltro">
          <img src="/src/assets/icons/close-primary-60.svg" alt="Fechar" class="icon icon--lg" />
        </button>
      </header>

      <div class="modal__content" @click="fecharDropdownsLocais">
        <div class="field">
          <div class="field__label-container"><label class="field__label">Analisar</label></div>
          <div class="radio-group-horizontal">
            <label class="radio-container">
              <input
                type="radio"
                class="radio-input"
                value="PRODUTO"
                v-model="formFiltro.tipo"
                @change="resetarIds"
              />
              <span class="radio-mark"></span>
              <span class="size-14 neutral-100">Produtos</span>
            </label>
            <label class="radio-container">
              <input
                type="radio"
                class="radio-input"
                value="CATEGORIA"
                v-model="formFiltro.tipo"
                @change="resetarIds"
              />
              <span class="radio-mark"></span>
              <span class="size-14 neutral-100">Categorias</span>
            </label>
          </div>
        </div>

        <div class="field">
          <div class="field__label-container">
            <label class="field__label">Evolução agrupada por</label>
          </div>
          <select class="input input-select" v-model="formFiltro.agrupamento">
            <option value="SEMANA">Semana</option>
            <option value="MES">Mês</option>
            <option value="TRIMESTRE">Trimestre</option>
            <option value="SEMESTRE">Semestre</option>
            <option value="ANO">Ano</option>
          </select>
        </div>

        <div class="form-row">
          <div class="field">
            <div class="field__label-container">
              <label class="field__label">Data Início</label>
            </div>
            <input type="date" class="input" v-model="formFiltro.dataInicio" />
          </div>
          <div class="field">
            <div class="field__label-container"><label class="field__label">Data Fim</label></div>
            <input type="date" class="input" v-model="formFiltro.dataFim" />
          </div>
        </div>

        <div class="field mt-2" v-if="formFiltro.tipo === 'CATEGORIA'">
          <label class="checkbox-container">
            <input type="checkbox" class="checkbox-input" v-model="formFiltro.apenasExclusivos" />
            <div class="checkmark"></div>
            <span class="size-14 neutral-100 fw-medium"
              >Considerar apenas vendas exclusivas da categoria</span
            >
          </label>
        </div>

        <hr class="mt-2 mb-2" style="border: 0; border-top: 1px solid var(--neutral-20)" />

        <template v-if="formFiltro.tipo === 'PRODUTO'">
          <div class="field mb-3">
            <div class="field__label-container">
              <label class="field__label">Filtrar por Categorias (Opcional)</label>
            </div>

            <div class="custom-multi-select" @click.stop>
              <div class="multi-select-header input" @click="toggleDropdownCategoria">
                <span class="neutral-80">
                  {{
                    formFiltro.categoriasSelecionadas.length === 0
                      ? 'Todas as Categorias'
                      : formFiltro.categoriasSelecionadas.length + ' categorias selecionadas'
                  }}
                </span>
                <img
                  src="/src/assets/icons/arrow-down-secondary.svg"
                  class="icon--sm"
                  :class="{ 'rotate-180': isDropdownCategoriaOpen }"
                />
              </div>

              <div class="multi-select-dropdown" v-if="isDropdownCategoriaOpen">
                <div class="multi-select-list">
                  <p v-if="opcoesCarregando" class="size-12 neutral-60 text-center p-2">
                    Carregando...
                  </p>
                  <template v-else>
                    <label class="checkbox-container select-item select-all-item">
                      <input
                        type="checkbox"
                        class="checkbox-input"
                        v-model="todasCategoriasFiltro"
                      />
                      <div class="checkmark"></div>
                      <span class="size-14 neutral-100 fw-bold">Selecionar Todas</span>
                    </label>
                    <label
                      v-for="cat in listaCategorias"
                      :key="cat.id"
                      class="checkbox-container select-item"
                    >
                      <input
                        type="checkbox"
                        class="checkbox-input"
                        :value="cat.id"
                        v-model="formFiltro.categoriasSelecionadas"
                      />
                      <div class="checkmark"></div>
                      <span class="size-14 neutral-100 title-clamp">{{ cat.nome }}</span>
                    </label>
                  </template>
                </div>
              </div>
            </div>
          </div>

          <div class="field">
            <div class="field__label-container">
              <label class="field__label">Selecione os Produtos</label>
            </div>

            <div class="selected-chips mb-2" v-if="formFiltro.idsSelecionados.length > 0">
              <span v-for="id in formFiltro.idsSelecionados" :key="id" class="chip">
                {{ getNomeOpcao(id) }}
                <button class="chip-remove" @click.stop="removerId(id)">✕</button>
              </span>
            </div>

            <div class="custom-multi-select" @click.stop>
              <div class="multi-select-header input" @click="toggleDropdownProduto">
                <span class="neutral-80"
                  >{{ formFiltro.idsSelecionados.length }} produtos selecionados</span
                >
                <img
                  src="/src/assets/icons/arrow-down-secondary.svg"
                  class="icon--sm"
                  :class="{ 'rotate-180': isDropdownProdutoOpen }"
                />
              </div>

              <div class="multi-select-dropdown" v-if="isDropdownProdutoOpen">
                <div class="multi-select-search">
                  <input
                    type="text"
                    v-model="searchProduto"
                    placeholder="Pesquisar produto..."
                    class="input input--sm"
                  />
                </div>
                <div class="multi-select-list">
                  <p v-if="opcoesCarregando" class="size-12 neutral-60 text-center p-2">
                    Carregando...
                  </p>
                  <p
                    v-else-if="opcoesFiltradas.length === 0"
                    class="size-12 neutral-60 text-center p-2"
                  >
                    Nenhum produto encontrado.
                  </p>
                  <template v-else>
                    <label class="checkbox-container select-item select-all-item">
                      <input
                        type="checkbox"
                        class="checkbox-input"
                        v-model="todosProdutosFiltrados"
                      />
                      <div class="checkmark"></div>
                      <span class="size-14 neutral-100 fw-bold">Selecionar Todos</span>
                    </label>
                    <label
                      v-for="opcao in opcoesFiltradas"
                      :key="opcao.id"
                      class="checkbox-container select-item"
                    >
                      <input
                        type="checkbox"
                        class="checkbox-input"
                        :value="opcao.id"
                        v-model="formFiltro.idsSelecionados"
                      />
                      <div class="checkmark"></div>
                      <span class="size-14 neutral-100 title-clamp">{{ opcao.nome }}</span>
                    </label>
                  </template>
                </div>
              </div>
            </div>
          </div>
        </template>

        <div class="field selection-box-field" v-if="formFiltro.tipo === 'CATEGORIA'">
          <div class="field__label-container">
            <label class="field__label">Selecione as Categorias</label>
          </div>
          <div class="checkbox-scroll-list">
            <p v-if="opcoesCarregando" class="size-12 neutral-60 text-center p-2">
              Carregando opções...
            </p>
            <template v-else>
              <label class="checkbox-container select-item select-all-item">
                <input
                  type="checkbox"
                  class="checkbox-input"
                  v-model="todasCategoriasSelecionadas"
                />
                <div class="checkmark"></div>
                <span class="size-14 neutral-100 fw-bold">Selecionar Todas</span>
              </label>

              <label
                v-for="opcao in listaCategorias"
                :key="opcao.id"
                class="checkbox-container select-item"
              >
                <input
                  type="checkbox"
                  class="checkbox-input"
                  :value="opcao.id"
                  v-model="formFiltro.idsSelecionados"
                />
                <div class="checkmark"></div>
                <span class="size-14 neutral-100">{{ opcao.nome }}</span>
              </label>
            </template>
          </div>
        </div>

        <span v-if="isBotaoGerarDesabilitado" class="size-12 danger mt-2" style="display: block">
          * Selecione pelo menos uma opção para gerar os gráficos.
        </span>
      </div>

      <footer class="modal__footer">
        <button
          type="button"
          class="btn btn--lg btn--white-primary border-primary"
          @click="fecharModalFiltro"
        >
          Cancelar
        </button>
        <button
          type="button"
          class="btn btn--lg btn--primary"
          :disabled="isBotaoGerarDesabilitado"
          @click="aplicarFiltro"
        >
          Gerar Gráficos
        </button>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'

import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

import { AnaliseController } from '@/controllers/admin/analise.controller'

type AgrupamentoTipo = 'SEMANA' | 'MES' | 'TRIMESTRE' | 'SEMESTRE' | 'ANO'
type AnaliseTipoEnvio = 'PRODUTO' | 'CATEGORIA' | 'PRODUTO_POR_CATEGORIA'

const showModalFiltro = ref(false)
const isLoadingComparativo = ref(false)
const isLoadingRanking = ref(false)
const opcoesCarregando = ref(false)

const metricaExibicao = ref<'QUANTIDADE' | 'FATURAMENTO'>('QUANTIDADE')

const respostaComparativoApi = ref<any>(null)
const respostaRankingApi = ref<any[]>([])

const isDropdownProdutoOpen = ref(false)
const isDropdownCategoriaOpen = ref(false)
const searchProduto = ref('')

const listaProdutos = ref<any[]>([])
const listaCategorias = ref<any[]>([])

const colorPalette = [
  '#a855f7',
  '#fb923c',
  '#38bdf8',
  '#fb7185',
  '#4ade80',
  '#facc15',
  '#818cf8',
  '#f472b6',
]

const dataAtual = new Date()
const dataSeisMesesAtras = new Date()
dataSeisMesesAtras.setMonth(dataAtual.getMonth() - 6)

const formatarDataInput = (d: Date) => d.toISOString().split('T')[0]

const formFiltro = reactive({
  tipo: 'PRODUTO' as 'PRODUTO' | 'CATEGORIA',
  dataInicio: formatarDataInput(dataSeisMesesAtras),
  dataFim: formatarDataInput(dataAtual),
  agrupamento: 'MES' as AgrupamentoTipo,
  categoriasSelecionadas: [] as number[],
  idsSelecionados: [] as number[],
  apenasExclusivos: false,
})

const filtroAtivo = reactive({
  ...formFiltro,
  tipoEnvio: 'PRODUTO' as AnaliseTipoEnvio,
  idsEnvio: [] as number[],
})

const fecharDropdownsLocais = () => {
  isDropdownProdutoOpen.value = false
  isDropdownCategoriaOpen.value = false
}

const toggleDropdownCategoria = () => {
  isDropdownProdutoOpen.value = false
  isDropdownCategoriaOpen.value = !isDropdownCategoriaOpen.value
}

const toggleDropdownProduto = () => {
  isDropdownCategoriaOpen.value = false
  isDropdownProdutoOpen.value = !isDropdownProdutoOpen.value
}

const opcoesFiltradas = computed(() => {
  let baseProdutos = listaProdutos.value
  if (formFiltro.tipo === 'PRODUTO' && formFiltro.categoriasSelecionadas.length > 0) {
    baseProdutos = baseProdutos.filter(
      (prod) =>
        prod.categorias &&
        prod.categorias.some((c: any) => formFiltro.categoriasSelecionadas.includes(c.id)),
    )
  }

  if (!searchProduto.value) return baseProdutos
  const termo = searchProduto.value.toLowerCase()
  return baseProdutos.filter((op) => op.nome.toLowerCase().includes(termo))
})

const getNomeOpcao = (id: number) => {
  const listaBase = formFiltro.tipo === 'PRODUTO' ? listaProdutos.value : listaCategorias.value
  const op = listaBase.find((o) => o.id === id)
  return op ? op.nome : `ID: ${id}`
}

const removerId = (id: number) => {
  formFiltro.idsSelecionados = formFiltro.idsSelecionados.filter((selected) => selected !== id)
}

const resetarIds = () => {
  formFiltro.idsSelecionados = []
  formFiltro.categoriasSelecionadas = []
  searchProduto.value = ''
  fecharDropdownsLocais()
}

watch(
  () => formFiltro.categoriasSelecionadas,
  () => {
    formFiltro.idsSelecionados = []
  },
  { deep: true },
)

const todasCategoriasFiltro = computed({
  get: () =>
    listaCategorias.value.length > 0 &&
    formFiltro.categoriasSelecionadas.length === listaCategorias.value.length,
  set: (marcou: boolean) => {
    formFiltro.categoriasSelecionadas = marcou ? listaCategorias.value.map((c) => c.id) : []
  },
})

const todosProdutosFiltrados = computed({
  get: () =>
    opcoesFiltradas.value.length > 0 &&
    formFiltro.idsSelecionados.length === opcoesFiltradas.value.length,
  set: (marcou: boolean) => {
    formFiltro.idsSelecionados = marcou ? opcoesFiltradas.value.map((p) => p.id) : []
  },
})

const todasCategoriasSelecionadas = computed({
  get: () =>
    listaCategorias.value.length > 0 &&
    formFiltro.idsSelecionados.length === listaCategorias.value.length,
  set: (marcou: boolean) => {
    formFiltro.idsSelecionados = marcou ? listaCategorias.value.map((c) => c.id) : []
  },
})

const isBotaoGerarDesabilitado = computed(() => {
  if (formFiltro.tipo === 'PRODUTO') {
    return formFiltro.idsSelecionados.length === 0 && formFiltro.categoriasSelecionadas.length === 0
  }
  return formFiltro.idsSelecionados.length === 0
})

const carregarOpcoesIniciais = async () => {
  opcoesCarregando.value = true
  try {
    const [resProd, resCat] = await Promise.all([
      AnaliseController.listarProdutosFiltro(),
      AnaliseController.listarCategoriasFiltro(),
    ])
    if (resProd.success) listaProdutos.value = resProd.data
    if (resCat.success) listaCategorias.value = resCat.data
  } catch (err) {
    console.error('Erro ao carregar os dados base', err)
  } finally {
    opcoesCarregando.value = false
  }
}

const chartComparativoConfig = computed(() => {
  if (!respostaComparativoApi.value || !respostaComparativoApi.value.datasets) {
    return { labels: [], datasets: [] }
  }

  const datasetsMapeados = respostaComparativoApi.value.datasets.map((ds: any, index: number) => {
    const dadosReais =
      metricaExibicao.value === 'QUANTIDADE' ? ds.dadosQuantidade : ds.dadosFaturamento
    const cor = colorPalette[index % colorPalette.length]

    return {
      label: ds.nome,
      data: dadosReais,
      borderColor: cor,
      backgroundColor: cor,
      tension: 0.4,
      pointBackgroundColor: '#fff',
      pointBorderColor: cor,
      pointRadius: 4,
      pointHoverRadius: 6,
      borderWidth: 2,
    }
  })

  return {
    labels: respostaComparativoApi.value.eixoX || [],
    datasets: datasetsMapeados,
  }
})

const formatarMoeda = (valor: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor)
}

const getTooltipFormat = (val: any) => {
  return metricaExibicao.value === 'FATURAMENTO' ? formatarMoeda(val) : val + ' un.'
}

const formatarValorRanking = (item: any) => {
  if (metricaExibicao.value === 'QUANTIDADE') {
    return `${item.quantidade} un.`
  }
  return item.faturamentoFormatado || formatarMoeda(item.faturamento || 0)
}

const chartOptionsLinha = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom' as const,
      labels: {
        usePointStyle: true,
        padding: 20,
        font: { family: "'Inter', sans-serif", size: 12 },
      },
    },
    tooltip: {
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      titleFont: { size: 13, family: "'Inter', sans-serif" },
      bodyFont: { size: 13, family: "'Inter', sans-serif" },
      padding: 12,
      cornerRadius: 8,
      callbacks: { label: (c: any) => `${c.dataset.label}: ${getTooltipFormat(c.parsed.y)}` },
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      grid: { color: '#e2e8f0', drawBorder: false, borderDash: [5, 5] },
      ticks: {
        font: { family: "'Inter', sans-serif" },
        callback: (v: any) => (metricaExibicao.value === 'FATURAMENTO' ? formatarMoeda(v) : v),
      },
    },
    x: {
      grid: { color: '#e2e8f0', drawBorder: false, borderDash: [5, 5] },
      ticks: { font: { family: "'Inter', sans-serif" } },
    },
  },
}

onMounted(async () => {
  await carregarOpcoesIniciais()

  if (listaProdutos.value.length > 0) {
    formFiltro.idsSelecionados = listaProdutos.value.slice(0, 3).map((i) => i.id)
    aplicarFiltro()
  }
})

const mudarMetrica = async (novaMetrica: 'QUANTIDADE' | 'FATURAMENTO') => {
  metricaExibicao.value = novaMetrica
  await carregarRanking()
}

const abrirModalFiltro = () => {
  fecharDropdownsLocais()
  showModalFiltro.value = true
}

const fecharModalFiltro = () => {
  fecharDropdownsLocais()
  showModalFiltro.value = false
}

const aplicarFiltro = async () => {
  fecharModalFiltro()

  if (formFiltro.tipo === 'PRODUTO') {
    if (formFiltro.idsSelecionados.length > 0) {
      filtroAtivo.tipoEnvio = 'PRODUTO'
      filtroAtivo.idsEnvio = [...formFiltro.idsSelecionados]
    } else if (formFiltro.categoriasSelecionadas.length > 0) {
      filtroAtivo.tipoEnvio = 'PRODUTO_POR_CATEGORIA'
      filtroAtivo.idsEnvio = [...formFiltro.categoriasSelecionadas]
    } else {
      filtroAtivo.tipoEnvio = 'PRODUTO'
      filtroAtivo.idsEnvio = []
    }
  } else {
    filtroAtivo.tipoEnvio = 'CATEGORIA'
    filtroAtivo.idsEnvio = [...formFiltro.idsSelecionados]
  }

  filtroAtivo.tipo = formFiltro.tipo
  filtroAtivo.dataInicio = formFiltro.dataInicio
  filtroAtivo.dataFim = formFiltro.dataFim
  filtroAtivo.agrupamento = formFiltro.agrupamento
  filtroAtivo.apenasExclusivos = formFiltro.apenasExclusivos

  await Promise.all([carregarComparativo(), carregarRanking()])
}

const carregarComparativo = async () => {
  isLoadingComparativo.value = true
  try {
    const res = await AnaliseController.comparar(
      filtroAtivo.dataInicio as any,
      filtroAtivo.dataFim as any,
      filtroAtivo.agrupamento,
      filtroAtivo.tipoEnvio,
      filtroAtivo.idsEnvio,
      filtroAtivo.apenasExclusivos,
    )
    respostaComparativoApi.value = res.success && res.data ? res.data : null
  } catch (error) {
    console.error('Erro ao gerar comparativo:', error)
    respostaComparativoApi.value = null
  } finally {
    isLoadingComparativo.value = false
  }
}

const carregarRanking = async () => {
  isLoadingRanking.value = true
  try {
    const limiteRanking = filtroAtivo.tipoEnvio === 'CATEGORIA' ? 1000 : 10

    const res = await AnaliseController.ranking(
      filtroAtivo.dataInicio as any,
      filtroAtivo.dataFim as any,
      filtroAtivo.tipoEnvio,
      metricaExibicao.value,
      limiteRanking,
      filtroAtivo.apenasExclusivos,
      filtroAtivo.idsEnvio,
    )
    respostaRankingApi.value = res.success && res.data ? res.data : []
  } catch (error) {
    console.error('Erro ao gerar ranking:', error)
    respostaRankingApi.value = []
  } finally {
    isLoadingRanking.value = false
  }
}
</script>

<style scoped>
.admin-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 32px;
  margin-top: 48px;
}

.admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.header-info h1,
.header-info p {
  margin: 0;
  line-height: 1.2;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.btn-filtro {
  width: 114px;
  gap: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.global-metric-toggle {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  margin-top: -16px;
}

.toggle-container {
  display: flex;
  background-color: var(--white-gray);
  border-radius: 8px;
  padding: 4px;
  border: 1px solid var(--neutral-20);
}

.toggle-btn {
  border: none;
  background: transparent;
  padding: 8px 24px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: var(--font-medium);
  color: var(--neutral-80);
  cursor: pointer;
  transition: all 0.2s;
}

.toggle-btn--active {
  background-color: var(--white);
  color: var(--primary-100);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
  font-weight: var(--font-semibold);
}

.charts-grid {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.chart-section {
  width: 100%;
}

.chart-card {
  background-color: var(--white);
  border: 1px solid var(--secondary-40);
  border-radius: 16px;
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.02);
}

.chart-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.chart-body {
  position: relative;
  height: 400px;
  width: 100%;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  background-color: #fafafa;
  border-radius: 8px;
  border: 1px dashed var(--neutral-40);
}

.ranking-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ranking-item {
  display: flex;
  align-items: center;
  padding: 16px;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  gap: 16px;
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.ranking-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.ranking-position {
  width: 40px;
  display: flex;
  justify-content: center;
}

.medal {
  font-size: 16px;
  font-weight: bold;
  color: var(--neutral-60);
}

.medal-1 {
  color: #eab308;
  font-size: 20px;
} /* Ouro */
.medal-2 {
  color: #94a3b8;
  font-size: 18px;
} /* Prata */
.medal-3 {
  color: #b45309;
  font-size: 18px;
} /* Bronze */

.ranking-details {
  flex: 1;
}

.ranking-details p {
  margin: 0;
}

.ranking-value {
  text-align: right;
}

.modal-mais-largo {
  width: 550px !important;
  max-width: 90vw;
}

.form-row {
  display: flex;
  gap: 16px;
}
.form-row .field {
  flex: 1;
}

.radio-group-horizontal {
  display: flex;
  gap: 24px;
  margin-top: 8px;
}

.input-select {
  padding-right: 32px;
  cursor: pointer;
  background-image: url('/src/assets/icons/arrow-down-secondary.svg');
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 16px;
  appearance: none;
}

.selected-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.chip {
  background-color: var(--primary-100);
  color: white;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.chip-remove {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  font-size: 14px;
  padding: 0;
  line-height: 1;
}

.custom-multi-select {
  position: relative;
  width: 100%;
}
.multi-select-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
}
.multi-select-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  background: white;
  border: 1px solid var(--neutral-40);
  border-radius: 8px;
  margin-top: 4px;
  z-index: 100;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}
.multi-select-search {
  padding: 12px;
  border-bottom: 1px solid var(--neutral-20);
}
.multi-select-list {
  max-height: 200px;
  overflow-y: auto;
  padding: 8px 0;
}
.multi-select-list::-webkit-scrollbar {
  width: 6px;
}
.multi-select-list::-webkit-scrollbar-thumb {
  background-color: var(--neutral-40);
  border-radius: 8px;
}
.select-item {
  padding: 8px 12px;
  margin: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
}
.select-item:hover {
  background-color: #f8fafc;
}

.select-all-item {
  padding-bottom: 12px;
  border-bottom: 1px solid var(--neutral-20);
  margin-bottom: 8px;
}

.selection-box-field {
  display: flex;
  flex-direction: column;
  margin-top: 16px;
}
.checkbox-scroll-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid var(--neutral-40);
  border-radius: 8px;
  padding: 16px;
  background-color: #fafafa;
}
.checkbox-scroll-list::-webkit-scrollbar {
  width: 6px;
}
.checkbox-scroll-list::-webkit-scrollbar-thumb {
  background-color: var(--neutral-40);
  border-radius: 8px;
}

.checkbox-container,
.radio-container {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  user-select: none;
}
.checkbox-input,
.radio-input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  width: 0;
  height: 0;
}
.checkmark,
.radio-mark {
  position: relative;
  flex-shrink: 0;
  height: 20px;
  width: 20px;
  background-color: var(--white);
  border: 1px solid var(--neutral-40);
}
.checkmark {
  border-radius: 4px;
}
.radio-mark {
  border-radius: 50%;
}

.checkbox-container input:checked ~ .checkmark,
.radio-container input:checked ~ .radio-mark {
  border-color: var(--primary-100);
}
.checkmark:after,
.radio-mark:after {
  content: '';
  position: absolute;
  display: none;
}
.checkbox-container input:checked ~ .checkmark:after,
.radio-container input:checked ~ .radio-mark:after {
  display: block;
}
.checkbox-container .checkmark:after {
  left: 6px;
  top: 2px;
  width: 5px;
  height: 10px;
  border: solid var(--primary-100);
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}
.radio-container .radio-mark:after {
  top: 4px;
  left: 4px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--primary-100);
}

.mt-1 {
  margin-top: 4px;
}
.mt-2 {
  margin-top: 16px;
}
.mt-3 {
  margin-top: 24px;
}
.mt-4 {
  margin-top: 32px;
}
.mb-2 {
  margin-bottom: 16px;
}
.mb-3 {
  margin-bottom: 24px;
}
.p-2 {
  padding: 16px;
}
.text-center {
  text-align: center;
}
.danger {
  color: #e53e3e;
}
.rotate-180 {
  transform: rotate(180deg);
}
.title-clamp {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
