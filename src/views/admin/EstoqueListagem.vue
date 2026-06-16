<template>
  <div class="admin-container">
    <header class="admin-header">
      <div class="header-info">
        <h1 class="fw-semibold size-24 primary-100">Estoque</h1>
        <p class="fw-regular size-14 neutral-80">
          Visualize os produtos cadastrados no seu estoque.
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
              placeholder="Pesquise por nome do produto"
            />
            <div class="icon-search" style="cursor: pointer" @click="carregarEstoque">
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

        <button
          type="button"
          class="btn btn--lg btn--primary"
          @click="irParaRegistroEntrada"
          style="width: auto; padding: 0 24px; white-space: nowrap"
        >
          Registrar entrada
        </button>
      </div>
    </header>

    <section class="table-section">
      <div class="table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th style="text-align: left">Código do produto</th>
              <th style="text-align: left">Produto</th>
              <th style="text-align: left">Medida</th>
              <th style="text-align: center">Qtd. disponível</th>
              <th style="text-align: center">Qtd. reservada</th>
              <th style="text-align: left">Valor de venda</th>
              <th style="text-align: left">Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loadingGlobal">
              <td colspan="8" style="text-align: center; padding: 40px 0" class="neutral-80">
                Carregando dados...
              </td>
            </tr>
            <tr v-else-if="estoqueExibido.length === 0">
              <td colspan="8" style="text-align: center; padding: 40px 0" class="neutral-80">
                Nenhum registro encontrado no estoque.
              </td>
            </tr>
            <tr v-else v-for="item in estoqueExibido" :key="item.id">
              <td class="fw-regular size-14 neutral-80" style="text-align: left">
                {{ item.produto?.codigo || '-' }}
              </td>
              <td class="fw-regular size-14 neutral-80" style="text-align: left">
                {{ item.produto?.nome || '-' }}
              </td>
              <td class="fw-regular size-14 neutral-80" style="text-align: left">
                {{ item.tamanho || item.volume || '-' }}
              </td>
              <td class="fw-regular size-14 neutral-80" style="text-align: center">
                {{ item.saldo?.quantidadeDisponivel ?? '0' }}
              </td>
              <td class="fw-regular size-14 neutral-80" style="text-align: center">
                {{ item.saldo?.quantidadeReservada ?? '0' }}
              </td>
              <td class="fw-regular size-14 neutral-80" style="text-align: left">
                {{ formatarMoeda(item.saldo?.valorVendaAtual) }}
              </td>
              <td style="text-align: left">
                <span
                  :class="[
                    'fw-semibold size-14',
                    item.produto?.status === 'ATIVO' || item.produto?.status === true
                      ? 'success'
                      : 'danger',
                  ]"
                >
                  {{
                    item.produto?.status === 'ATIVO' || item.produto?.status === true
                      ? 'Ativo'
                      : 'Inativo'
                  }}
                </span>
              </td>
              <td>
                <div class="table-actions">
                  <button
                    type="button"
                    class="action-view"
                    title="Ver detalhes"
                    @click="verDetalhes(item.id)"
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
            Mostrando {{ pad(estoqueExibido.length) }} de {{ pad(totalRegistros) }}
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
            <button
              type="button"
              v-for="i in totalPaginas"
              :key="i"
              :class="['page-num', i === estadoTabela.filtros.page ? 'page-num--active' : '']"
              @click="mudarPagina(i)"
            >
              {{ i }}
            </button>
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
            <label class="field__label">Código do Produto</label>
          </div>
          <input
            type="text"
            class="input"
            v-model="modalFiltros.produtoCodigo"
            placeholder="Digite o código"
          />
        </div>

        <div class="field">
          <div class="field__label-container">
            <label class="field__label">Nome do Produto</label>
          </div>
          <input
            type="text"
            class="input"
            v-model="modalFiltros.produtoNome"
            placeholder="Digite o nome"
          />
        </div>

        <div class="field">
          <div class="field__label-container"><label class="field__label">Categoria</label></div>
          <input
            type="text"
            class="input"
            v-model="modalFiltros.categoria"
            placeholder="Digite a categoria"
          />
        </div>

        <div class="field">
          <div class="field__label-container"><label class="field__label">Tamanho</label></div>
          <input
            type="text"
            class="input"
            v-model="modalFiltros.tamanho"
            placeholder="Ex: P, M, G"
          />
        </div>

        <div class="field">
          <div class="field__label-container"><label class="field__label">Volume</label></div>
          <input
            type="text"
            class="input"
            v-model="modalFiltros.volume"
            placeholder="Ex: 500ml, 1kg"
          />
        </div>

        <div class="field">
          <div class="field__label-container"><label class="field__label">Fornecedor</label></div>
          <input
            type="text"
            class="input"
            v-model="modalFiltros.fornecedor"
            placeholder="Nome do fornecedor"
          />
        </div>

        <div class="field">
          <div class="field__label-container">
            <label class="field__label">Período de Entrada</label>
          </div>
          <div style="display: flex; gap: 8px">
            <input
              type="date"
              class="input"
              v-model="modalFiltros.dataEntradaInicio"
              title="Data de Início"
            />
            <input
              type="date"
              class="input"
              v-model="modalFiltros.dataEntradaFim"
              title="Data de Fim"
            />
          </div>
        </div>

        <div class="field">
          <div class="field__label-container">
            <label class="field__label">Status do Produto</label>
          </div>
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
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { EstoqueController } from '@/controllers/admin/estoque.controller'

const router = useRouter()

const loadingGlobal = ref(false)
const showModalFiltro = ref(false)
const pesquisaRapida = ref('')
const totalRegistros = ref(0)

const estadoTabela = reactive({
  filtros: {
    produtoCodigo: '',
    produtoNome: '',
    produtoStatus: '',
    categoria: '',
    tamanho: '',
    volume: '',
    fornecedor: '',
    dataEntradaInicio: '',
    dataEntradaFim: '',
    page: 1,
    size: 10,
  },
  estoque: [] as any[],
})

const modalFiltros = reactive({
  produtoCodigo: '',
  produtoNome: '',
  categoria: '',
  tamanho: '',
  volume: '',
  fornecedor: '',
  dataEntradaInicio: '',
  dataEntradaFim: '',
  statusAtivo: false,
  statusInativo: false,
})

let debounceTimer: any = null
const handlePesquisaRapida = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    estadoTabela.filtros.produtoNome = pesquisaRapida.value
    modalFiltros.produtoNome = pesquisaRapida.value

    estadoTabela.filtros.page = 1
    carregarEstoque()
  }, 500)
}

const estoqueExibido = computed(() => {
  if (estadoTabela.estoque.length > estadoTabela.filtros.size) {
    const { page, size } = estadoTabela.filtros
    const inicio = (page - 1) * size
    return estadoTabela.estoque.slice(inicio, inicio + size)
  }
  return estadoTabela.estoque
})

const totalPaginas = computed(() => {
  return Math.ceil(totalRegistros.value / estadoTabela.filtros.size) || 1
})

const pad = (num: number) => String(num).padStart(2, '0')

const formatarMoeda = (valor: any) => {
  if (valor === null || valor === undefined) return 'R$ 0,00'
  const numero = typeof valor === 'string' ? parseFloat(valor) : valor
  if (isNaN(numero)) return 'R$ 0,00'
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(numero)
}

onMounted(() => {
  carregarEstoque()
})

const carregarEstoque = async () => {
  loadingGlobal.value = true
  try {
    const result = await EstoqueController.consultarAvancado(estadoTabela.filtros)
    if (result.success && result.data) {
      estadoTabela.estoque = Array.isArray(result.data) ? result.data : []

      if ((result as any).meta && (result as any).meta.total !== undefined) {
        totalRegistros.value = (result as any).meta.total
      } else {
        totalRegistros.value = estadoTabela.estoque.length
      }
    } else {
      estadoTabela.estoque = []
    }
  } catch (error) {
    console.error('Erro ao carregar estoque:', error)
  } finally {
    loadingGlobal.value = false
  }
}

const mudarPagina = (novaPagina: number) => {
  if (novaPagina >= 1 && novaPagina <= totalPaginas.value) {
    estadoTabela.filtros.page = novaPagina
    carregarEstoque()
  }
}

const verDetalhes = (estoqueId: any) => {
  router.push({ name: 'estoque-detalhes', params: { id: estoqueId } })
}

const irParaRegistroEntrada = () => {
  router.push('/admin/estoque/entrada')
}

const abrirModalFiltro = () => {
  showModalFiltro.value = true
}

const limparFiltroModal = () => {
  modalFiltros.produtoCodigo = ''
  modalFiltros.produtoNome = ''
  modalFiltros.categoria = ''
  modalFiltros.tamanho = ''
  modalFiltros.volume = ''
  modalFiltros.fornecedor = ''
  modalFiltros.dataEntradaInicio = ''
  modalFiltros.dataEntradaFim = ''
  modalFiltros.statusAtivo = false
  modalFiltros.statusInativo = false

  pesquisaRapida.value = ''

  estadoTabela.filtros.produtoCodigo = ''
  estadoTabela.filtros.produtoNome = ''
  estadoTabela.filtros.produtoStatus = ''
  estadoTabela.filtros.categoria = ''
  estadoTabela.filtros.tamanho = ''
  estadoTabela.filtros.volume = ''
  estadoTabela.filtros.fornecedor = ''
  estadoTabela.filtros.dataEntradaInicio = ''
  estadoTabela.filtros.dataEntradaFim = ''
  estadoTabela.filtros.page = 1

  showModalFiltro.value = false
  carregarEstoque()
}

const aplicarFiltroModal = () => {
  pesquisaRapida.value = modalFiltros.produtoNome.trim() 

  estadoTabela.filtros.produtoCodigo = modalFiltros.produtoCodigo.trim()
  estadoTabela.filtros.produtoNome = modalFiltros.produtoNome.trim()
  estadoTabela.filtros.categoria = modalFiltros.categoria.trim()
  estadoTabela.filtros.tamanho = modalFiltros.tamanho.trim()
  estadoTabela.filtros.volume = modalFiltros.volume.trim()
  estadoTabela.filtros.fornecedor = modalFiltros.fornecedor.trim()
  estadoTabela.filtros.dataEntradaInicio = modalFiltros.dataEntradaInicio
  estadoTabela.filtros.dataEntradaFim = modalFiltros.dataEntradaFim

  if (modalFiltros.statusAtivo && !modalFiltros.statusInativo) {
    estadoTabela.filtros.produtoStatus = 'ATIVO'
  } else if (!modalFiltros.statusAtivo && modalFiltros.statusInativo) {
    estadoTabela.filtros.produtoStatus = 'INATIVO'
  } else {
    estadoTabela.filtros.produtoStatus = ''
  }

  estadoTabela.filtros.page = 1
  showModalFiltro.value = false
  carregarEstoque()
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
  width: 480px; /* Igual aos produtos para ficar maior */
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
  text-align: center;
  white-space: nowrap;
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
  background-color: #f8fafc;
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
