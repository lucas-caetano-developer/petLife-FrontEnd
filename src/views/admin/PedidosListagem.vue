<template>
  <div class="admin-container">
    <header class="admin-header">
      <div class="header-info">
        <h1 class="fw-semibold size-24 primary-100">Pedidos</h1>
        <p class="fw-regular size-14 neutral-80">
          Visualize os pedidos realizados dos seus clientes.
        </p>
      </div>

      <div class="header-actions">
        <div class="search-admin">
          <div class="input-group input-group--search">
            <input
              type="text"
              v-model="pesquisaRapida"
              @input="handlePesquisaRapida"
              class="input input--search"
              placeholder="Pesquise por nome do cliente"
            />
            <div class="icon-search" style="cursor: pointer" @click="carregarPedidos">
              <img
                src="/src/assets/icons/search-secondary.svg"
                alt="Buscar"
                class="icon icon--sm"
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          class="btn btn--lg btn--white-primary border-primary btn-filtro"
          @click="abrirModalFiltro"
        >
          <img src="/src/assets/icons/filter-primary.svg" class="icon icon--sm" alt="Filtro" />
          Filtro
        </button>
      </div>
    </header>

    <section class="table-section">
      <div class="table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th style="text-align: left">Número do pedido</th>
              <th style="text-align: left">Data de operação</th>
              <th style="text-align: left">Cliente</th>
              <th style="text-align: left">Valor total</th>
              <th style="text-align: left">Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loadingGlobal">
              <td colspan="6" style="text-align: center; padding: 40px 0" class="neutral-80">
                Carregando dados...
              </td>
            </tr>
            <tr v-else-if="estadoTabela.pedidos.length === 0">
              <td colspan="6" style="text-align: center; padding: 40px 0" class="neutral-80">
                Nenhum pedido encontrado com os filtros aplicados.
              </td>
            </tr>
            <tr v-else v-for="pedido in pedidosPaginados" :key="pedido.id">
              <td class="fw-semibold size-14 neutral-100" style="text-align: left">
                {{ pedido.codigo || pedido.id || '-' }}
              </td>
              <td class="fw-regular size-14 neutral-80" style="text-align: left">
                {{ formatarData(pedido.dataPedido || pedido.createdAt) }}
              </td>
              <td class="fw-regular size-14 neutral-80" style="text-align: left">
                {{ pedido.cliente?.nome || '-' }}
              </td>
              <td class="fw-regular size-14 neutral-80" style="text-align: left">
                {{ formatarMoeda(pedido.valorTotal || pedido.total) }}
              </td>
              <td style="text-align: left">
                <span :class="['fw-semibold size-14', getStatusColorClass(pedido.status)]">
                  {{ formatarStatusExibicao(pedido.status) }}
                </span>
              </td>
              <td>
                <div class="table-actions">
                  <button
                    type="button"
                    class="action-view"
                    title="Ver detalhes"
                    @click="verDetalhes(pedido.id)"
                  >
                    <img
                      src="/src/assets/icons/eye-on-secondary.svg"
                      alt="Ver"
                      class="icon icon--sm"
                    />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer class="table-pagination-wrapper" v-if="estadoTabela.pedidos.length > 0">
        <div class="pagination-container">
          <span class="fw-regular size-14 neutral-100">
            Mostrando {{ pad(pedidosPaginados.length) }} de {{ pad(estadoTabela.pedidos.length) }}
          </span>
          <div class="pagination-controls">
            <button
              type="button"
              class="page-arrow"
              :disabled="estadoTabela.filtros.page <= 1"
              @click="mudarPagina(estadoTabela.filtros.page - 1)"
            >
              &#9664;
            </button>

            <template v-for="(item, index) in paginasExibidas" :key="index">
              <span v-if="item === '...'" class="page-ellipsis">...</span>
              <button
                v-else
                type="button"
                :class="['page-num', item === estadoTabela.filtros.page ? 'page-num--active' : '']"
                @click="mudarPagina(Number(item))"
              >
                {{ item }}
              </button>
            </template>

            <button
              type="button"
              class="page-arrow"
              :disabled="estadoTabela.filtros.page >= totalPaginas"
              @click="mudarPagina(estadoTabela.filtros.page + 1)"
            >
              &#9654;
            </button>
          </div>
        </div>
      </footer>
    </section>
  </div>

  <div
    :class="['modal-overlay modal-overlay--right', showModalFiltro ? 'modal-overlay--open' : '']"
    @click.self="showModalFiltro = false"
  >
    <div class="modal-box modal-box--right">
      <header class="modal__header">
        <h3 class="fw-medium size-20 white">
          <img src="/src/assets/icons/filter-white.svg" alt="Filtro" class="icon icon--lg" />
          Filtro
        </h3>
        <button type="button" class="fechar-modal" @click="showModalFiltro = false">
          <img src="/src/assets/icons/close-primary-60.svg" alt="Fechar" class="icon icon--lg" />
        </button>
      </header>

      <div class="modal__content">
        <div class="field">
          <div class="field__label-container">
            <label class="field__label">Número do Pedido</label>
          </div>
          <input
            type="text"
            class="input"
            v-model="modalFiltros.codigo"
            placeholder="Digite o número"
          />
        </div>

        <div class="field">
          <div class="field__label-container"><label class="field__label">Data Início</label></div>
          <input type="date" class="input" v-model="modalFiltros.dataInicio" />
        </div>

        <div class="field">
          <div class="field__label-container"><label class="field__label">Data Fim</label></div>
          <input type="date" class="input" v-model="modalFiltros.dataFim" />
        </div>

        <div class="field">
          <div class="field__label-container"><label class="field__label">Status</label></div>
          <div class="dropdown" :class="{ 'dropdown--open': dropdownsAbertos.status }">
            <div
              class="dropdown__header"
              @click.stop="dropdownsAbertos.status = !dropdownsAbertos.status"
            >
              <span
                :class="[
                  'dropdown__selected',
                  !modalFiltros.status ? 'dropdown__selected--placeholder' : '',
                ]"
              >
                {{ modalFiltros.statusLabel }}
              </span>
              <div class="dropdown__icon">
                <img src="/src/assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
              </div>
            </div>
            <div class="dropdown__list" v-show="dropdownsAbertos.status">
              <div
                v-for="st in listaStatusDisponiveis"
                :key="st.value"
                class="dropdown__option"
                @click="selecionarStatus(st)"
              >
                {{ st.label }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer class="modal__footer_lateral">
        <button
          type="button"
          class="btn btn--lg btn--white-primary border-primary"
          @click="limparFiltroModal"
        >
          Limpar
        </button>
        <button type="button" class="btn btn--lg btn--primary" @click="aplicarFiltroModal">
          Filtrar
        </button>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { PedidoAdminController } from '@/controllers/admin/pedido-admin.controller'

const router = useRouter()

const loadingGlobal = ref(false)
const showModalFiltro = ref(false)
const pesquisaRapida = ref('')

const dropdownsAbertos = reactive({
  status: false,
})

const paginasExibidas = computed(() => {
  const total = totalPaginas.value
  const atual = estadoTabela.filtros.page
  const paginas = []

  if (total <= 5) {
    for (let i = 1; i <= total; i++) paginas.push(i)
  } else {
    paginas.push(1)
    if (atual > 3) paginas.push('...')

    let inicio = Math.max(2, atual - 1)
    let fim = Math.min(total - 1, atual + 1)

    if (atual <= 3) fim = Math.min(total - 1, 4)
    if (atual >= total - 2) inicio = Math.max(2, total - 3)

    for (let i = inicio; i <= fim; i++) paginas.push(i)
    if (atual < total - 2) paginas.push('...')
    paginas.push(total)
  }
  return paginas
})

const estadoTabela = reactive({
  filtros: {
    clienteNome: '',
    codigo: '',
    dataInicio: '',
    dataFim: '',
    status: '',
    page: 1,
    size: 10,
  },
  pedidos: [] as any[],
})

const modalFiltros = reactive({
  codigo: '',
  dataInicio: '',
  dataFim: '',
  status: '',
  statusLabel: 'Selecione',
})

const listaStatusDisponiveis = [
  { value: 'EM_PROCESSAMENTO', label: 'Em Processamento' },
  { value: 'APROVADO', label: 'Aprovado' },
  { value: 'REPROVADO', label: 'Reprovado' },
  { value: 'CANCELADO', label: 'Cancelado' },
  { value: 'EM_TRANSITO', label: 'Em Trânsito' },
  { value: 'ENTREGUE', label: 'Entregue' },
  { value: 'EM_TROCA', label: 'Em Troca' },
  { value: 'TROCA_RECUSADA', label: 'Troca Recusada' },
  { value: 'TROCA_AUTORIZADA', label: 'Troca Autorizada' },
  { value: 'TROCADO', label: 'Trocado' },
]

let debounceTimer: any = null
const handlePesquisaRapida = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    estadoTabela.filtros.clienteNome = pesquisaRapida.value.trim()
    estadoTabela.filtros.page = 1
    carregarPedidos()
  }, 500)
}

const pedidosPaginados = computed(() => {
  const { page, size } = estadoTabela.filtros
  const inicio = (page - 1) * size
  const fim = inicio + size
  return estadoTabela.pedidos.slice(inicio, fim)
})

const totalPaginas = computed(() => {
  return Math.ceil(estadoTabela.pedidos.length / estadoTabela.filtros.size) || 1
})

const pad = (num: number) => String(num).padStart(2, '0')

const formatarMoeda = (valor: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor || 0)
}

const formatarData = (dataStr: string) => {
  if (!dataStr) return '...'
  const data = new Date(dataStr)
  return isNaN(data.getTime()) ? '...' : data.toLocaleDateString('pt-BR')
}

const formatarStatusExibicao = (status: string) => {
  if (!status) return 'Processando'
  return status
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/(^\w|\s\w)/g, (c) => c.toUpperCase())
}

const getStatusColorClass = (status: string) => {
  const s = status?.toUpperCase() || ''

  if (['ENTREGUE', 'APROVADO', 'TROCADO'].includes(s)) return 'success'
  if (['CANCELADO', 'REPROVADO', 'TROCA_RECUSADA'].includes(s)) return 'danger'
  if (['EM_TROCA', 'TROCA_AUTORIZADA'].includes(s)) return 'warning'

  return 'primary-100'
}

onMounted(() => {
  window.addEventListener('click', fecharDropdownsGlobais)
  carregarPedidos()
})

onUnmounted(() => {
  window.removeEventListener('click', fecharDropdownsGlobais)
})

const fecharDropdownsGlobais = () => {
  dropdownsAbertos.status = false
}

const carregarPedidos = async () => {
  loadingGlobal.value = true
  const result = await PedidoAdminController.listAll()

  if (result.success) {
    let dadosFiltrados = Array.isArray(result.data) ? result.data : []

    if (estadoTabela.filtros.clienteNome) {
      const termo = estadoTabela.filtros.clienteNome.toLowerCase()
      dadosFiltrados = dadosFiltrados.filter((p: any) =>
        p.cliente?.nome?.toLowerCase().includes(termo),
      )
    }

    if (estadoTabela.filtros.codigo) {
      const codigoBusca = estadoTabela.filtros.codigo.toLowerCase()
      dadosFiltrados = dadosFiltrados.filter((p: any) =>
        String(p.codigo || p.id)
          .toLowerCase()
          .includes(codigoBusca),
      )
    }

    if (estadoTabela.filtros.status) {
      dadosFiltrados = dadosFiltrados.filter((p: any) => p.status === estadoTabela.filtros.status)
    }

    if (estadoTabela.filtros.dataInicio) {
      const dataInicio = new Date(estadoTabela.filtros.dataInicio).getTime()
      dadosFiltrados = dadosFiltrados.filter((p: any) => {
        const dataP = new Date(p.dataPedido || p.createdAt).getTime()
        return dataP >= dataInicio
      })
    }

    if (estadoTabela.filtros.dataFim) {
      const dFim = new Date(estadoTabela.filtros.dataFim)
      dFim.setHours(23, 59, 59, 999) 
      const dataFim = dFim.getTime()
      dadosFiltrados = dadosFiltrados.filter((p: any) => {
        const dataP = new Date(p.dataPedido || p.createdAt).getTime()
        return dataP <= dataFim
      })
    }

    dadosFiltrados.sort((a, b) => {
      const dataA = new Date(a.dataPedido || a.createdAt).getTime()
      const dataB = new Date(b.dataPedido || b.createdAt).getTime()
      return dataB - dataA
    })

    estadoTabela.pedidos = dadosFiltrados
  }
  loadingGlobal.value = false
}

const mudarPagina = (novaPagina: number) => {
  if (novaPagina >= 1 && novaPagina <= totalPaginas.value) {
    estadoTabela.filtros.page = novaPagina
  }
}

const verDetalhes = (pedidoId: any) => {
  router.push({ name: 'admin-pedidos-detalhes', params: { id: pedidoId } })
}

const abrirModalFiltro = () => {
  showModalFiltro.value = true
}

const selecionarStatus = (st: any) => {
  modalFiltros.status = st.value
  modalFiltros.statusLabel = st.label
  dropdownsAbertos.status = false
}

const limparFiltroModal = () => {
  modalFiltros.codigo = ''
  modalFiltros.dataInicio = ''
  modalFiltros.dataFim = ''
  modalFiltros.status = ''
  modalFiltros.statusLabel = 'Selecione'

  pesquisaRapida.value = ''

  estadoTabela.filtros.clienteNome = ''
  estadoTabela.filtros.codigo = ''
  estadoTabela.filtros.dataInicio = ''
  estadoTabela.filtros.dataFim = ''
  estadoTabela.filtros.status = ''

  estadoTabela.filtros.page = 1

  showModalFiltro.value = false
  carregarPedidos()
}

const aplicarFiltroModal = () => {
  estadoTabela.filtros.codigo = modalFiltros.codigo.trim()
  estadoTabela.filtros.dataInicio = modalFiltros.dataInicio
  estadoTabela.filtros.dataFim = modalFiltros.dataFim
  estadoTabela.filtros.status = modalFiltros.status

  estadoTabela.filtros.page = 1
  showModalFiltro.value = false
  carregarPedidos()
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

.search-admin {
  width: 400px;
}

.search-admin .input-group {
  height: 44px;
  background-color: var(--white);
  border: 1px solid var(--neutral-20);
  border-radius: 8px;
  box-sizing: border-box;
  overflow: hidden;
}

.search-admin .input--search {
  height: 100%;
  margin: 0;
  border: none !important;
  box-shadow: none;
  outline: none;
  padding-left: 16px;
  width: 100%;
}

.border-primary {
  border: 1px solid var(--primary-100);
}

.btn-filtro {
  width: 104px;
  gap: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.table-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.table-container {
  background-color: var(--white);
  border: 1px solid var(--secondary-40);
  border-radius: 12px;
  overflow: hidden;
}

.admin-table {
  width: 100%;
  border-collapse: collapse;
}

.admin-table th {
  padding: 16px 24px;
  background-color: var(--white);
  border-bottom: 1px solid var(--secondary-40);
  color: var(--secondary-100);
  font-size: 14px;
  font-weight: var(--font-semibold);
  text-align: left;
  white-space: nowrap;
}

.admin-table td {
  padding: 16px 24px;
  border-bottom: 1px solid var(--secondary-40);
  vertical-align: middle;
  text-align: left;
}

.admin-table tbody tr:last-child td {
  border-bottom: none;
}

.admin-table tbody tr:nth-child(odd) {
  background-color: var(--hoover-campo);
}

.admin-table tbody tr:nth-child(even) {
  background-color: var(--white);
}

.table-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
}

.action-view {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  background: none;
  border: none;
  cursor: pointer;
  transition: opacity 0.2s;
}

.action-view:hover {
  opacity: 0.7;
}

/* ==========================================
   PAGINAÇÃO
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

/* ==========================================
   DROPDOWNS DO MODAL (Usando CSS Global)
========================================== */
.dropdown {
  position: relative;
  width: 100%;
}
.dropdown__header {
  height: 44px;
  padding: 0 16px;
  border: 1px solid var(--neutral-40);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  background-color: var(--white);
}
.dropdown__selected {
  font-size: 14px;
  color: var(--neutral-100);
}
.dropdown__selected--placeholder {
  color: var(--neutral-60);
}
.dropdown__icon {
  transition: transform 0.2s;
}
.dropdown--open .dropdown__icon {
  transform: rotate(180deg);
}
.dropdown__list {
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  background-color: var(--white);
  border: 1px solid var(--neutral-40);
  border-radius: 8px;
  margin-top: 4px;
  z-index: 100;
  max-height: 200px;
  overflow-y: auto;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}
.dropdown__option {
  padding: 12px 16px;
  font-size: 14px;
  color: var(--neutral-100);
  cursor: pointer;
}
.dropdown__option:hover {
  background-color: var(--white-gray);
}
.page-ellipsis {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  user-select: none;
}

.modal__footer_lateral {
  display: flex;
  gap: 16px;
  padding: 24px;
  border-top: 1px solid var(--neutral-20);
}

.modal__footer_lateral .btn {
  flex: 1;
}

/* Utilitários de Cor */
.success {
  color: #2f855a;
}
.danger {
  color: #e53e3e;
}
.warning {
  color: #d97706;
}
</style>
