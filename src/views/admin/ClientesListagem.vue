<template>
  <div class="admin-container">
    <header class="admin-header">
      <div class="header-info">
        <h1 class="fw-semibold size-24 primary-100">Clientes</h1>
        <p class="fw-regular size-14 neutral-80">
          Visualize os clientes cadastrados no seu sistema.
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
              placeholder="Pesquise por nome"
            />
            <div class="icon-search" style="cursor: pointer" @click="carregarClientes">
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

        <button type="button" class="btn btn--lg btn--primary btn-ranking" @click="irParaRankings">
          Ranking
        </button>
      </div>
    </header>

    <section class="table-section">
      <div class="table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Gênero</th>
              <th>Ranking</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loadingGlobal">
              <td colspan="7" style="text-align: center; padding: 40px 0" class="neutral-80">
                Carregando dados...
              </td>
            </tr>
            <tr v-else-if="clientesExibidos.length === 0">
              <td colspan="7" style="text-align: center; padding: 40px 0" class="neutral-80">
                Nenhum cliente encontrado.
              </td>
            </tr>
            <tr v-else v-for="cliente in clientesExibidos" :key="cliente.id">
              <td class="fw-semibold size-14 neutral-100">
                {{ cliente.codigo || cliente.id || '-' }}
              </td>
              <td class="fw-regular size-14 neutral-80">{{ cliente.nome || '-' }}</td>
              <td class="fw-regular size-14 neutral-80">{{ cliente.email || '-' }}</td>
              <td class="fw-regular size-14 neutral-80">{{ cliente.genero || '-' }}</td>
              <td class="fw-regular size-14 neutral-80">{{ getRankingDescricao(cliente) }}</td>
              <td
                :class="[
                  'fw-semibold size-14',
                  cliente.status === 'ATIVO' || cliente.status === true ? 'success' : 'danger',
                ]"
              >
                {{ cliente.status === 'ATIVO' || cliente.status === true ? 'Ativo' : 'Inativo' }}
              </td>
              <td>
                <div class="table-actions">
                  <label class="switch-container">
                    <input
                      type="checkbox"
                      class="switch-input"
                      :checked="cliente.status === 'ATIVO' || cliente.status === true"
                      @change="alternarStatus(cliente, $event)"
                    />
                    <span class="switch-track"></span>
                  </label>
                  <button
                    type="button"
                    class="action-view"
                    title="Ver detalhes"
                    @click="verDetalhes(cliente.id)"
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

      <footer class="table-pagination-wrapper" v-if="totalRegistros > 0">
        <div class="pagination-container">
          <span class="fw-regular size-14 neutral-100">
            Mostrando {{ pad(clientesExibidos.length) }} de {{ pad(totalRegistros) }}
          </span>
          <div class="pagination-controls">
            <button
              type="button"
              class="page-arrow"
              :disabled="estadoTabela.filtros.page === 0"
              @click="mudarPagina(estadoTabela.filtros.page - 1)"
            >
              &#9664;
            </button>
            <button
              type="button"
              v-for="i in totalPaginas"
              :key="i"
              :class="['page-num', i - 1 === estadoTabela.filtros.page ? 'page-num--active' : '']"
              @click="mudarPagina(i - 1)"
            >
              {{ i }}
            </button>
            <button
              type="button"
              class="page-arrow"
              :disabled="estadoTabela.filtros.page >= totalPaginas - 1"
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
          <div class="field__label-container"><label class="field__label">Código</label></div>
          <input
            type="text"
            class="input"
            v-model="modalFiltros.codigo"
            placeholder="Digite o código"
          />
        </div>

        <div class="field">
          <div class="field__label-container"><label class="field__label">Nome</label></div>
          <input
            type="text"
            class="input"
            v-model="modalFiltros.nome"
            placeholder="Digite o nome"
          />
        </div>

        <div class="field">
          <div class="field__label-container"><label class="field__label">E-mail</label></div>
          <input
            type="email"
            class="input"
            v-model="modalFiltros.email"
            placeholder="Digite o e-mail"
          />
        </div>

        <div class="field">
          <div class="field__label-container"><label class="field__label">Gênero</label></div>
          <div :class="['dropdown', dropdownsAbertos.genero ? 'dropdown--open' : '']">
            <div
              class="dropdown__header"
              @click.stop="dropdownsAbertos.genero = !dropdownsAbertos.genero"
            >
              <span
                :class="[
                  'dropdown__selected',
                  !modalFiltros.genero ? 'dropdown__selected--placeholder' : '',
                ]"
              >
                {{ modalFiltros.generoLabel }}
              </span>
              <div class="dropdown__icon">
                <img src="/src/assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
              </div>
            </div>
            <div class="dropdown__list" v-show="dropdownsAbertos.genero">
              <div
                v-for="gen in dominios.generos"
                :key="gen.id || gen.value"
                class="dropdown__option"
                @click="selecionarGenero(gen)"
              >
                {{ gen.label || gen.descricao || gen.nome }}
              </div>
            </div>
          </div>
        </div>

        <div class="field">
          <div class="field__label-container"><label class="field__label">Status</label></div>
          <div class="filtro-status-container">
            <label class="checkbox-container">
              <input type="checkbox" class="checkbox-input" v-model="modalFiltros.statusAtivo" />
              <div class="checkmark"></div>
              <span class="fw-regular size-14 neutral-80">Ativo</span>
            </label>
            <label class="checkbox-container">
              <input type="checkbox" class="checkbox-input" v-model="modalFiltros.statusInativo" />
              <div class="checkmark"></div>
              <span class="fw-regular size-14 neutral-80">Inativo</span>
            </label>
          </div>
        </div>

        <div class="field">
          <div class="field__label-container"><label class="field__label">Ranking</label></div>
          <div :class="['dropdown', dropdownsAbertos.ranking ? 'dropdown--open' : '']">
            <div
              class="dropdown__header"
              @click.stop="dropdownsAbertos.ranking = !dropdownsAbertos.ranking"
            >
              <span
                :class="[
                  'dropdown__selected',
                  !modalFiltros.ranking ? 'dropdown__selected--placeholder' : '',
                ]"
              >
                {{ modalFiltros.rankingLabel }}
              </span>
              <div class="dropdown__icon">
                <img src="/src/assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
              </div>
            </div>
            <div class="dropdown__list" v-show="dropdownsAbertos.ranking">
              <div
                v-for="rank in dominios.rankings"
                :key="rank.id || rank.value"
                class="dropdown__option"
                @click="selecionarRanking(rank)"
              >
                {{ rank.label || rank.descricao || rank.nome }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer class="modal__footer">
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
import { ClienteAdminController } from '@/controllers/admin/cliente-admin.controller'
import { DominioController } from '@/controllers/shared/dominio.controller'

const router = useRouter()

const loadingGlobal = ref(false)
const showModalFiltro = ref(false)
const pesquisaRapida = ref('')
const totalRegistros = ref(0)

const dropdownsAbertos = reactive({
  genero: false,
  ranking: false,
})

const dominios = reactive({
  generos: [] as any[],
  rankings: [] as any[],
})

const estadoTabela = reactive({
  filtros: {
    nome: '',
    codigo: '',
    email: '',
    genero: '',
    ranking: '',
    status: '',
    page: 0,
    size: 10,
  },
  clientes: [] as any[],
})

const modalFiltros = reactive({
  codigo: '',
  nome: '',
  email: '',
  genero: '',
  generoLabel: 'Selecione',
  ranking: '',
  rankingLabel: 'Selecione',
  statusAtivo: false,
  statusInativo: false,
})

let debounceTimer: any = null
const handlePesquisaRapida = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    estadoTabela.filtros.nome = pesquisaRapida.value
    modalFiltros.nome = pesquisaRapida.value
    estadoTabela.filtros.page = 0
    carregarClientes()
  }, 500)
}

const clientesExibidos = computed(() => {
  if (estadoTabela.clientes.length > estadoTabela.filtros.size) {
    const { page, size } = estadoTabela.filtros
    const inicio = page * size
    return estadoTabela.clientes.slice(inicio, inicio + size)
  }
  return estadoTabela.clientes
})

const totalPaginas = computed(() => {
  return Math.ceil(totalRegistros.value / estadoTabela.filtros.size) || 1
})

const pad = (num: number) => String(num).padStart(2, '0')

const getRankingDescricao = (cliente: any) => {
  if (!cliente?.ranking) return 'Sem rank'
  if (typeof cliente.ranking === 'string') return cliente.ranking
  return cliente.ranking.descricao || 'Sem rank'
}

const fecharDropdownsGlobais = () => {
  dropdownsAbertos.genero = false
  dropdownsAbertos.ranking = false
}

onMounted(() => {
  window.addEventListener('click', fecharDropdownsGlobais)
  carregarClientes()
  carregarDominiosFiltro()
})

onUnmounted(() => {
  window.removeEventListener('click', fecharDropdownsGlobais)
})

const carregarClientes = async () => {
  loadingGlobal.value = true
  try {
    const result = await ClienteAdminController.search(estadoTabela.filtros)
    if (result.success) {
      estadoTabela.clientes = Array.isArray(result.data) ? result.data : []

      if (result.meta && result.meta.totalElements !== undefined) {
        totalRegistros.value = result.meta.totalElements
      } else {
        totalRegistros.value = estadoTabela.clientes.length
      }
    }
  } catch (error) {
    console.error('Erro ao carregar clientes:', error)
  } finally {
    loadingGlobal.value = false
  }
}

const carregarDominiosFiltro = async () => {
  const result = await DominioController.getAll()
  if (result.success && result.data) {
    dominios.generos = result.data.generos || []
    dominios.rankings = result.data.rankings || []
  }
}

const mudarPagina = (novaPagina: number) => {
  estadoTabela.filtros.page = novaPagina
  carregarClientes() 
}

const alternarStatus = async (cliente: any, event: Event) => {
  const input = event.target as HTMLInputElement
  input.disabled = true
  const marcarComoAtivo = input.checked

  const action = marcarComoAtivo
    ? ClienteAdminController.activate
    : ClienteAdminController.inactivate
  const result = await action(cliente.id)

  if (!result.success) {
    alert(result.message || 'Não foi possível atualizar o status.')
    input.checked = !marcarComoAtivo
  } else {
    await carregarClientes() 
  }
  input.disabled = false
}

const verDetalhes = (clienteId: any) => {
  router.push({ name: 'clientes-detalhes', params: { id: clienteId } })
}

const irParaRankings = () => {
  router.push('/admin/clientes/rankings')
}

const abrirModalFiltro = () => {
  modalFiltros.nome = estadoTabela.filtros.nome
  pesquisaRapida.value = estadoTabela.filtros.nome
  showModalFiltro.value = true
}

const selecionarGenero = (gen: any) => {
  modalFiltros.genero = gen.value !== undefined ? gen.value : gen.id
  modalFiltros.generoLabel = gen.label || gen.descricao || gen.nome
  dropdownsAbertos.genero = false
}

const selecionarRanking = (rank: any) => {
  modalFiltros.ranking = rank.value !== undefined ? rank.value : rank.id
  modalFiltros.rankingLabel = rank.label || rank.descricao || rank.nome
  dropdownsAbertos.ranking = false
}

const limparFiltroModal = () => {
  modalFiltros.codigo = ''
  modalFiltros.nome = ''
  modalFiltros.email = ''
  modalFiltros.genero = ''
  modalFiltros.generoLabel = 'Selecione'
  modalFiltros.ranking = ''
  modalFiltros.rankingLabel = 'Selecione'
  modalFiltros.statusAtivo = false
  modalFiltros.statusInativo = false
  pesquisaRapida.value = ''

  estadoTabela.filtros.codigo = ''
  estadoTabela.filtros.nome = ''
  estadoTabela.filtros.email = ''
  estadoTabela.filtros.genero = ''
  estadoTabela.filtros.ranking = ''
  estadoTabela.filtros.status = ''
  estadoTabela.filtros.page = 0

  showModalFiltro.value = false
  carregarClientes()
}

const aplicarFiltroModal = () => {
  pesquisaRapida.value = modalFiltros.nome.trim()

  estadoTabela.filtros.codigo = modalFiltros.codigo.trim()
  estadoTabela.filtros.nome = modalFiltros.nome.trim()
  estadoTabela.filtros.email = modalFiltros.email.trim()
  estadoTabela.filtros.genero = modalFiltros.genero
  estadoTabela.filtros.ranking = modalFiltros.ranking

  if (modalFiltros.statusAtivo && !modalFiltros.statusInativo) {
    estadoTabela.filtros.status = 'ATIVO'
  } else if (!modalFiltros.statusAtivo && modalFiltros.statusInativo) {
    estadoTabela.filtros.status = 'INATIVO'
  } else {
    estadoTabela.filtros.status = ''
  }

  estadoTabela.filtros.page = 0
  showModalFiltro.value = false
  carregarClientes()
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

.btn-ranking {
  width: 98px;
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
  text-align: center;
  white-space: nowrap;
}

.sort-icon {
  margin-left: 4px;
  vertical-align: middle;
  cursor: pointer;
}

.admin-table td {
  padding: 16px 24px;
  border-bottom: 1px solid var(--secondary-40);
  vertical-align: middle;
  text-align: center;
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
  justify-content: center;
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

.filtro-status-container {
  display: flex;
  align-items: center;
  gap: 16px;
}

.success {
  color: #2f855a;
}
.danger {
  color: #e53e3e;
}
</style>
