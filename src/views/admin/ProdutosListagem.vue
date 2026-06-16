<template>
  <div class="admin-container">
    <header class="admin-header">
      <div class="header-info">
        <h1 class="fw-semibold size-24 primary-100">Produtos</h1>
        <p class="fw-regular size-14 neutral-80">
          Visualize os produtos cadastrados no seu sistema.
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
              placeholder="Pesquise por nome ou código"
            />
            <div class="icon-search" style="cursor: pointer" @click="carregarProdutos">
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

        <button type="button" class="btn btn--lg btn--primary btn-new" @click="irParaCriacao">
          + Criar novo produto
        </button>
      </div>
    </header>

    <section class="table-section">
      <div class="table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Código do produto</th>
              <th>Nome</th>
              <th>Categoria</th>
              <th>Tipo de pet</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loadingGlobal">
              <td colspan="6" style="text-align: center; padding: 40px 0" class="neutral-80">
                Carregando dados...
              </td>
            </tr>
            <tr v-else-if="produtosExibidos.length === 0">
              <td colspan="6" style="text-align: center; padding: 40px 0" class="neutral-80">
                Nenhum produto encontrado.
              </td>
            </tr>
            <tr v-else v-for="produto in produtosExibidos" :key="produto.id">
              <td class="fw-regular size-14 neutral-80">
                {{ produto.codigo || '-' }}
              </td>
              <td class="fw-regular size-14 neutral-80">{{ produto.nome || '-' }}</td>
              <td class="fw-regular size-14 neutral-80">
                {{ formatarCategorias(produto.categorias) }}
              </td>
              <td class="fw-regular size-14 neutral-80">{{ produto.tipoPet || '-' }}</td>
              <td
                :class="[
                  'fw-semibold size-14',
                  produto.status === 'ATIVO' || produto.status === true ? 'success' : 'danger',
                ]"
              >
                {{ produto.status === 'ATIVO' || produto.status === true ? 'Ativo' : 'Inativo' }}
              </td>
              <td>
                <div class="table-actions">
                  <label class="switch-container">
                    <input
                      type="checkbox"
                      class="switch-input"
                      :checked="produto.status === 'ATIVO' || produto.status === true"
                      @click.prevent="abrirModalStatus(produto)"
                    />
                    <span class="switch-track"></span>
                  </label>

                  <button
                    type="button"
                    class="action-btn"
                    title="Ver detalhes"
                    @click="verDetalhes(produto.id)"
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
            Mostrando {{ pad(produtosExibidos.length) }} de {{ pad(totalRegistros) }}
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
          <div class="field__label-container">
            <label class="field__label">Código de barras</label>
          </div>
          <input
            type="text"
            class="input"
            v-model="modalFiltros.codigoBarras"
            placeholder="Digite o código de barras"
          />
        </div>

        <div class="field">
          <div class="field__label-container">
            <label class="field__label">Grupo de precificação</label>
          </div>
          <input
            type="text"
            class="input"
            v-model="modalFiltros.grupoPrecificacao"
            placeholder="Ex: Premium, Padrão..."
          />
        </div>

        <div class="field">
          <div class="field__label-container"><label class="field__label">Tipo de pet</label></div>
          <input
            type="text"
            class="input"
            v-model="modalFiltros.tipoPet"
            placeholder="Ex: Cachorro, Gato..."
          />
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

  <div
    class="modal-overlay"
    :class="{ 'modal-overlay--open': showModalStatusConfirm }"
    @click.self="fecharModalStatus"
  >
    <div class="modal-box modal-status-box">
      <div
        :class="['modal__icon-custom', isAtivando ? 'icon-success-outline' : 'icon-danger-outline']"
      >
        <img src="/src/assets/icons/modal-alert.svg" alt="Atenção" />
      </div>

      <h2 class="fw-semibold size-20 neutral-100 mt-2 text-center">
        {{ isAtivando ? 'Ativar produto' : 'Inativar produto' }}
      </h2>
      <p class="size-14 neutral-80 mt-1 text-center" style="max-width: 90%">
        Você tem certeza que deseja {{ isAtivando ? 'ativar' : 'inativar' }} o produto "{{
          produtoSelecionado?.nome
        }}"?
      </p>

      <div class="field w-100 mt-4">
        <label class="field__label"
          >Categoria de {{ isAtivando ? 'ativação' : 'inativação' }}</label
        >
        <div :class="['dropdown', dropdownsAbertos.motivo ? 'dropdown--open' : '']">
          <div
            class="dropdown__header"
            @click.stop="dropdownsAbertos.motivo = !dropdownsAbertos.motivo"
          >
            <span
              :class="[
                'dropdown__selected',
                !formStatus.motivoId ? 'dropdown__selected--placeholder' : '',
              ]"
            >
              {{ formStatus.motivoLabel }}
            </span>
            <div class="dropdown__icon">
              <img src="/src/assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
            </div>
          </div>
          <div class="dropdown__list" v-show="dropdownsAbertos.motivo">
            <div
              v-for="motivo in motivosFiltrados"
              :key="motivo.id"
              class="dropdown__option"
              @click="selecionarMotivo(motivo)"
            >
              {{ motivo.categoria }}
            </div>
            <div v-if="motivosFiltrados.length === 0" class="dropdown__option neutral-60">
              Nenhuma categoria encontrada.
            </div>
          </div>
        </div>
      </div>

      <div class="field w-100 mt-3">
        <label class="field__label">Justificativa</label>
        <textarea
          v-model="formStatus.justificativa"
          class="input textarea-status"
          placeholder="Insira a justificativa"
        ></textarea>
      </div>

      <div class="status-actions w-100 mt-4">
        <button
          type="button"
          :class="[
            'btn btn--lg btn-auto',
            isAtivando ? 'btn--outline-success' : 'btn--outline-danger',
          ]"
          @click="fecharModalStatus"
          :disabled="isProcessingStatus"
        >
          Cancelar
        </button>
        <button
          type="button"
          :class="['btn btn--lg btn-auto', isAtivando ? 'btn--success' : 'btn--danger']"
          @click="confirmarMudancaStatus"
          :disabled="isProcessingStatus || !formStatus.motivoId || !formStatus.justificativa.trim()"
        >
          {{ isProcessingStatus ? 'Processando...' : 'Confirmar' }}
        </button>
      </div>
    </div>
  </div>

  <div class="modal-overlay" :class="{ 'modal-overlay--open': showModalStatusSuccess }">
    <div class="modal-box modal-status-box">
      <div class="modal__icon-custom icon-success-filled">
        <img src="/src/assets/icons/modal-success.svg" alt="Sucesso" />
      </div>
      <h2 class="fw-semibold size-20 neutral-100 mt-3 text-center">
        Produto {{ isAtivando ? 'ativado' : 'inativado' }}!
      </h2>
      <p class="size-14 neutral-80 mt-1 text-center">
        O produto foi {{ isAtivando ? 'ativado' : 'inativado' }} com sucesso.
      </p>
      <button type="button" class="btn btn--lg btn--success w-100 mt-4" @click="fecharModalSucesso">
        Fechar
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

import { ProdutoAdminController } from '@/controllers/admin/produto.controller'
import { MotivoStatusProdutoController } from '@/controllers/admin/motivo-status-produto.controller'

const router = useRouter()

const loadingGlobal = ref(false)
const showModalFiltro = ref(false)
const pesquisaRapida = ref('')
const totalRegistros = ref(0)

const dropdownsAbertos = reactive({
  motivo: false,
})

const fecharDropdownsGlobais = () => {
  dropdownsAbertos.motivo = false
}

const estadoTabela = reactive({
  filtros: {
    busca: '', 
    nome: '',
    codigo: '',
    codigoBarras: '',
    grupoPrecificacao: '',
    tipoPet: '',
    status: '',
    page: 1, 
    size: 10,
  },
  produtos: [] as any[],
})

const modalFiltros = reactive({
  codigo: '',
  nome: '',
  codigoBarras: '',
  grupoPrecificacao: '',
  tipoPet: '',
  statusAtivo: false,
  statusInativo: false,
})

let debounceTimer: any = null
const handlePesquisaRapida = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    estadoTabela.filtros.busca = pesquisaRapida.value

    estadoTabela.filtros.nome = ''
    estadoTabela.filtros.codigo = ''

    estadoTabela.filtros.page = 1 
    carregarProdutos()
  }, 500)
}

const produtosExibidos = computed(() => {
  if (estadoTabela.produtos.length > estadoTabela.filtros.size) {
    const { page, size } = estadoTabela.filtros
    const inicio = (page - 1) * size 
    return estadoTabela.produtos.slice(inicio, inicio + size)
  }
  return estadoTabela.produtos
})

const totalPaginas = computed(() => {
  return Math.ceil(totalRegistros.value / estadoTabela.filtros.size) || 1
})

const pad = (num: number) => String(num).padStart(2, '0')

const formatarCategorias = (categorias: any[]) => {
  if (!categorias || categorias.length === 0) return '-'
  return categorias.map((c: any) => c.nome || c.descricao).join(', ')
}

onMounted(() => {
  window.addEventListener('click', fecharDropdownsGlobais)
  carregarProdutos()
  carregarMotivos()
})

onUnmounted(() => {
  window.removeEventListener('click', fecharDropdownsGlobais)
})

const carregarProdutos = async () => {
  loadingGlobal.value = true
  try {
    const result = await ProdutoAdminController.search(estadoTabela.filtros)
    if (result.success && result.data) {
      estadoTabela.produtos = Array.isArray(result.data) ? result.data : []
      if ((result as any).meta && (result as any).meta.total !== undefined) {
        totalRegistros.value = (result as any).meta.total
      } else {
        totalRegistros.value = estadoTabela.produtos.length
      }
    } else {
      estadoTabela.produtos = []
    }
  } catch (error) {
    console.error('Erro ao carregar produtos:', error)
  } finally {
    loadingGlobal.value = false
  }
}

const mudarPagina = (novaPagina: number) => {
  if (novaPagina >= 1 && novaPagina <= totalPaginas.value) {
    estadoTabela.filtros.page = novaPagina
    carregarProdutos()
  }
}

const abrirModalFiltro = () => {
  modalFiltros.nome = estadoTabela.filtros.nome
  showModalFiltro.value = true
}

const limparFiltroModal = () => {
  modalFiltros.codigo = ''
  modalFiltros.nome = ''
  modalFiltros.codigoBarras = ''
  modalFiltros.grupoPrecificacao = ''
  modalFiltros.tipoPet = ''
  modalFiltros.statusAtivo = false
  modalFiltros.statusInativo = false

  pesquisaRapida.value = ''

  estadoTabela.filtros.busca = ''
  estadoTabela.filtros.codigo = ''
  estadoTabela.filtros.nome = ''
  estadoTabela.filtros.codigoBarras = ''
  estadoTabela.filtros.grupoPrecificacao = ''
  estadoTabela.filtros.tipoPet = ''
  estadoTabela.filtros.status = ''

  estadoTabela.filtros.page = 1

  showModalFiltro.value = false
  carregarProdutos()
}

const aplicarFiltroModal = () => {
  pesquisaRapida.value = ''
  estadoTabela.filtros.busca = ''

  estadoTabela.filtros.codigo = modalFiltros.codigo.trim()
  estadoTabela.filtros.nome = modalFiltros.nome.trim()
  estadoTabela.filtros.codigoBarras = modalFiltros.codigoBarras.trim()
  estadoTabela.filtros.grupoPrecificacao = modalFiltros.grupoPrecificacao.trim()
  estadoTabela.filtros.tipoPet = modalFiltros.tipoPet.trim()

  if (modalFiltros.statusAtivo && !modalFiltros.statusInativo) {
    estadoTabela.filtros.status = 'ATIVO'
  } else if (!modalFiltros.statusAtivo && modalFiltros.statusInativo) {
    estadoTabela.filtros.status = 'INATIVO'
  } else {
    estadoTabela.filtros.status = ''
  }

  estadoTabela.filtros.page = 1
  showModalFiltro.value = false
  carregarProdutos()
}

const irParaCriacao = () => {
  router.push('/admin/produtos/criar')
}

const verDetalhes = (id: number | string) => {
  router.push({ name: 'produtos-detalhes', params: { id } })
}

const motivosStatusLista = ref<any[]>([])
const showModalStatusConfirm = ref(false)
const showModalStatusSuccess = ref(false)
const isProcessingStatus = ref(false)
const produtoSelecionado = ref<any>(null)
const isAtivando = ref(false)

const formStatus = reactive({
  motivoId: '',
  motivoLabel: 'Selecione',
  justificativa: '',
})

const carregarMotivos = async () => {
  const result = await MotivoStatusProdutoController.list()
  if (result.success && result.data) {
    motivosStatusLista.value = result.data
  }
}

const motivosFiltrados = computed(() => {
  const eventoNecessario = isAtivando.value ? 'ATIVACAO' : 'INATIVACAO'
  return motivosStatusLista.value.filter((m) => m.tipoEvento === eventoNecessario)
})

const abrirModalStatus = (produto: any) => {
  produtoSelecionado.value = produto
  isAtivando.value = produto.status === 'INATIVO' || produto.status === false

  formStatus.motivoId = ''
  formStatus.motivoLabel = 'Selecione'
  formStatus.justificativa = ''

  showModalStatusConfirm.value = true
}

const fecharModalStatus = () => {
  showModalStatusConfirm.value = false
  produtoSelecionado.value = null
}

const selecionarMotivo = (motivo: any) => {
  formStatus.motivoId = motivo.id
  formStatus.motivoLabel = motivo.categoria || motivo.descricao
  dropdownsAbertos.motivo = false
}

const confirmarMudancaStatus = async () => {
  if (!produtoSelecionado.value) return
  isProcessingStatus.value = true

  const payload = {
    statusNovo: isAtivando.value ? 'ATIVO' : 'INATIVO',
    motivoStatusProdutoId: formStatus.motivoId,
    justificativa: formStatus.justificativa,
  }

  const result = await ProdutoAdminController.changeStatus(produtoSelecionado.value.id, payload)

  if (result.success) {
    showModalStatusConfirm.value = false
    showModalStatusSuccess.value = true
    await carregarProdutos() 
  } else {
    alert(result.message || 'Erro ao alterar o status do produto.')
  }
  isProcessingStatus.value = false
}

const fecharModalSucesso = () => {
  showModalStatusSuccess.value = false
  produtoSelecionado.value = null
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
  flex: 1;
  justify-content: flex-end;
}

.search-admin {
  width: 100%;
  max-width: 500px; 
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

.btn-new {
  width: auto !important; 
  padding: 0 24px !important;
  white-space: nowrap;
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

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  background: none;
  border: none;
  cursor: pointer;
  transition: opacity 0.2s;
}

.action-btn:hover {
  opacity: 0.7;
}

.switch-container {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
  margin: 0;
}
.switch-input {
  opacity: 0;
  width: 0;
  height: 0;
}
.switch-track {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--neutral-40, #ccc);
  transition: 0.3s;
  border-radius: 24px;
}
.switch-track:before {
  position: absolute;
  content: '';
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}
.switch-input:checked + .switch-track {
  background-color: #38a169; /* Verde de Ativo */
}
.switch-input:checked + .switch-track:before {
  transform: translateX(20px);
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

.modal-box.modal-status-box {
  width: 420px;
}

.modal__icon-custom {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: -8px;
}

.modal__icon-custom img {
  width: 24px;
  height: 24px;
  object-fit: contain;
}

.icon-danger-outline {
  border: 2px solid #e53e3e;
  background-color: #fee2e2;
}
.icon-success-outline {
  border: 2px solid #38a169;
  background-color: #d1fae5;
}
.icon-success-filled {
  background-color: #38a169;
}

.textarea-status {
  width: 100%;
  min-height: 100px;
  padding: 12px;
  border: 1px solid var(--neutral-40);
  border-radius: 8px;
  resize: none;
  font-family: inherit;
  box-sizing: border-box;
}

.status-actions {
  display: flex;
  gap: 16px;
  justify-content: space-between;
}

.btn-auto {
  flex: 1;
}

.btn--outline-danger {
  background-color: var(--white);
  color: #e53e3e;
  border: 1px solid #e53e3e;
}
.btn--outline-danger:hover {
  background-color: #fee2e2;
}

.btn--outline-success {
  background-color: var(--white);
  color: #38a169;
  border: 1px solid #38a169;
}
.btn--outline-success:hover {
  background-color: #d1fae5;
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

.w-100 {
  width: 100%;
}
.mt-1 {
  margin-top: 4px;
}
.mt-2 {
  margin-top: 8px;
}
.mt-3 {
  margin-top: 16px;
}
.mt-4 {
  margin-top: 24px;
}
.text-center {
  text-align: center;
}

/* Cores Tabela */
.success {
  color: #2f855a;
}
.danger {
  color: #e53e3e;
}
</style>
