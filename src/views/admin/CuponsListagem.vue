<template>
  <div class="admin-container">
    <header class="admin-header">
      <div class="header-info">
        <h1 class="fw-semibold size-24 primary-100">Cupons</h1>
        <p class="fw-regular size-14 neutral-80">Visualize os cupons cadastrados no seu sistema.</p>
      </div>

      <div class="header-actions">
        <button type="button" class="btn btn--lg btn--primary" @click="abrirModalCriar">
          Criar novo cupom
        </button>
      </div>
    </header>

    <section class="table-section">
      <div class="table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Código / Nome</th>
              <th>Valor do Desconto</th>
              <th>Data de expiração</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loadingGlobal">
              <td colspan="4" style="text-align: center" class="neutral-80">Carregando dados...</td>
            </tr>
            <tr v-else-if="estadoTabela.cupons.length === 0">
              <td colspan="4" style="text-align: center" class="neutral-80">
                Nenhum cupom encontrado.
              </td>
            </tr>
            <tr v-else v-for="cupom in cuponsPaginados" :key="cupom.id">
              <td class="fw-semibold size-14 neutral-100">
                {{ cupom.codigo || cupom.nome || '-' }}
              </td>
              <td class="fw-regular size-14 neutral-80">
                {{ cupom.valorFormatado || formatarMoeda(cupom.valor) }}
              </td>
              <td class="fw-regular size-14 neutral-80">
                {{ formatarData(cupom.dataValidade || cupom.dataExpiracao) }}
              </td>
              <td
                :class="[
                  'fw-semibold size-14',
                  getStatusColorClass(cupom.status || (cupom.ativo ? 'ATIVO' : 'INATIVO')),
                ]"
              >
                {{
                  cupom.status
                    ? formatarStatusExibicao(cupom.status)
                    : cupom.ativo
                      ? 'Ativo'
                      : 'Inativo'
                }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer class="table-pagination-wrapper" v-if="estadoTabela.cupons.length > 0">
        <div class="pagination-container">
          <span class="fw-regular size-14 neutral-100">
            Mostrando {{ pad(cuponsPaginados.length) }} de {{ pad(estadoTabela.cupons.length) }}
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

    <div
      class="modal-overlay"
      :class="{ 'modal-overlay--open': showModalCriar }"
      @click.self="fecharModalCriar"
    >
      <div class="modal-box creation-popup-box">
        <div class="modal-icon-green">
          <span class="info-exclamation-mark-green">!</span>
        </div>

        <h2 class="modal__title mt-3">Criar novo cupom</h2>
        <p class="modal__description neutral-80 size-14 text-center mt-1 mb-4">
          Insira os dados do cupom promocional.
        </p>

        <div class="modal-form-content">
          <div class="field">
            <div class="field__label-container">
              <label class="field__label">Código do Cupom <span class="danger">*</span></label>
            </div>
            <input
              type="text"
              class="input text-uppercase"
              v-model="novoCupom.codigo"
              placeholder="Ex: PROMO10"
              style="text-transform: uppercase"
            />
          </div>

          <div class="field mt-3">
            <div class="field__label-container">
              <label class="field__label">Tipo de desconto <span class="danger">*</span></label>
            </div>
            <div class="dropdown" :class="{ 'dropdown--open': dropdownsAbertos.tipoDesconto }">
              <div
                class="dropdown__header"
                @click.stop="dropdownsAbertos.tipoDesconto = !dropdownsAbertos.tipoDesconto"
              >
                <span class="dropdown__selected">{{ novoCupom.tipoDescontoLabel }}</span>
                <div class="dropdown__icon">
                  <img src="/src/assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
                </div>
              </div>
              <div class="dropdown__list" v-show="dropdownsAbertos.tipoDesconto">
                <div
                  v-for="tipo in tiposDescontoDisponiveis"
                  :key="tipo.value"
                  class="dropdown__option"
                  @click.stop="selecionarTipoDesconto(tipo)"
                >
                  {{ tipo.label }}
                </div>
              </div>
            </div>
          </div>

          <div class="field mt-3">
            <div class="field__label-container">
              <label class="field__label">Valor do desconto <span class="danger">*</span></label>
            </div>
            <input
              type="number"
              class="input"
              v-model="novoCupom.valor"
              :placeholder="novoCupom.tipoDesconto === 'FIXO' ? 'R$ 0,00' : '0%'"
              step="0.01"
              min="0"
            />
          </div>

          <div class="field mt-3">
            <div class="field__label-container">
              <label class="field__label">Data de expiração</label>
            </div>
            <input type="date" class="input" v-model="novoCupom.dataExpiracao" />
          </div>
        </div>

        <div class="modal__footer popup-actions-row mt-4">
          <button
            type="button"
            class="btn btn--lg btn-outline-green popup-btn"
            @click="fecharModalCriar"
            :disabled="isSaving"
          >
            Cancelar
          </button>
          <button
            type="button"
            class="btn btn--lg btn-fill-green popup-btn"
            @click="criarCupomApi"
            :disabled="isSaving"
          >
            {{ isSaving ? 'Salvando...' : 'Criar' }}
          </button>
        </div>
      </div>
    </div>

    <div
      class="modal-overlay"
      :class="{ 'modal-overlay--open': showModalSucesso }"
      @click.self="fecharModalSucesso"
    >
      <div class="modal-box creation-popup-box">
        <div class="modal-icon-green">
          <span class="info-check-mark-green">✓</span>
        </div>

        <h2 class="modal__title mt-3">Cupom criado!</h2>
        <p class="modal__description neutral-80 size-14 text-center mt-1 mb-4">
          O cupom foi registrado no sistema com sucesso.
        </p>

        <div class="modal__footer popup-actions-row w-100">
          <button
            type="button"
            class="btn btn--lg btn-fill-green popup-btn w-100"
            @click="fecharModalSucesso"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { CupomPromocionalAdminController } from '@/controllers/admin/cupom-promocional.controller.ts'

const loadingGlobal = ref(false)
const isSaving = ref(false)
const showModalCriar = ref(false)
const showModalSucesso = ref(false)

const estadoTabela = reactive({
  filtros: {
    page: 1,
    size: 10,
  },
  cupons: [] as any[],
})

const dropdownsAbertos = reactive({ tipoDesconto: false })
const tiposDescontoDisponiveis = [
  { value: 'FIXO', label: 'Fixo (R$)' },
  { value: 'PERCENTUAL', label: 'Percentual (%)' },
]

const novoCupom = reactive({
  codigo: '',
  tipoDesconto: 'FIXO',
  tipoDescontoLabel: 'Fixo (R$)',
  valor: '',
  dataExpiracao: '',
})

onMounted(() => {
  window.addEventListener('click', fecharDropdownsGlobais)
  carregarCupons()
})

onUnmounted(() => {
  window.removeEventListener('click', fecharDropdownsGlobais)
})

const fecharDropdownsGlobais = () => {
  dropdownsAbertos.tipoDesconto = false
}

const carregarCupons = async () => {
  loadingGlobal.value = true
  try {
    const result = await CupomPromocionalAdminController.listAll()
    if (result.success) {
      estadoTabela.cupons = Array.isArray(result.data) ? result.data : []
    }
  } catch (error) {
    console.error('Erro ao carregar cupons', error)
  } finally {
    loadingGlobal.value = false
  }
}

const cuponsPaginados = computed(() => {
  const { page, size } = estadoTabela.filtros
  const inicio = (page - 1) * size
  const fim = inicio + size
  return estadoTabela.cupons.slice(inicio, fim)
})

const totalPaginas = computed(() => {
  return Math.ceil(estadoTabela.cupons.length / estadoTabela.filtros.size) || 1
})

const mudarPagina = (novaPagina: number) => {
  if (novaPagina >= 1 && novaPagina <= totalPaginas.value) {
    estadoTabela.filtros.page = novaPagina
  }
}

const pad = (num: number) => String(num).padStart(2, '0')

const abrirModalCriar = () => {
  novoCupom.codigo = ''
  novoCupom.valor = ''
  novoCupom.dataExpiracao = ''
  novoCupom.tipoDesconto = 'FIXO'
  novoCupom.tipoDescontoLabel = 'Fixo (R$)'
  showModalCriar.value = true
}

const fecharModalCriar = () => {
  showModalCriar.value = false
}

const selecionarTipoDesconto = (tipo: any) => {
  novoCupom.tipoDesconto = tipo.value
  novoCupom.tipoDescontoLabel = tipo.label
  dropdownsAbertos.tipoDesconto = false
  novoCupom.valor = ''
}

const criarCupomApi = async () => {
  if (!novoCupom.codigo.trim() || !novoCupom.valor) {
    alert('Preencha os campos obrigatórios (Código e Valor).')
    return
  }

  isSaving.value = true

  const payload = {
    codigo: novoCupom.codigo.trim().toUpperCase(),
    tipoDesconto: novoCupom.tipoDesconto,
    valor: Number(novoCupom.valor),
    dataValidade: novoCupom.dataExpiracao ? `${novoCupom.dataExpiracao}T23:59:59.999Z` : undefined,
    ativo: true,
  }

  const result = await CupomPromocionalAdminController.create(payload)

  isSaving.value = false

  if (result.success) {
    showModalCriar.value = false
    showModalSucesso.value = true
    await carregarCupons()
  } else {
    alert(result.message || 'Erro ao criar cupom.')
  }
}

const fecharModalSucesso = () => {
  showModalSucesso.value = false
}

const formatarMoeda = (valor: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor || 0)
}

const formatarData = (dataStr: string) => {
  if (!dataStr) return 'Sem validade'
  const data = new Date(dataStr)
  const dataAjustada = new Date(data.getTime() + data.getTimezoneOffset() * 60000)
  return isNaN(dataAjustada.getTime()) ? 'Sem validade' : dataAjustada.toLocaleDateString('pt-BR')
}

const formatarStatusExibicao = (status: string) => {
  if (!status) return '-'
  return status
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/^\w/, (c) => c.toUpperCase())
}

const getStatusColorClass = (status: string) => {
  const s = status?.toUpperCase() || ''
  if (s === 'ATIVO') return 'success'
  if (s === 'EXPIRADO' || s === 'INATIVO') return 'danger'
  return 'primary-100'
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

.success {
  color: #2f855a;
}
.danger {
  color: #e53e3e;
}

/* =========================================================
   ESTILOS ESPECÍFICOS DOS MODAIS (TEMA VERDE - IMAGEM)
========================================================= */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}

.modal-overlay--open {
  opacity: 1;
  pointer-events: auto;
}

.creation-popup-box {
  background: #ffffff;
  border-radius: var(--border-radius-lg, 16px);
  width: 400px;
  padding: 32px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0px 10px 25px rgba(0, 0, 0, 0.08);
}

.modal-icon-green {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background-color: #e6f4ea; /* Fundo verde claro */
  display: flex;
  align-items: center;
  justify-content: center;
}

.info-exclamation-mark-green {
  color: #38a169; /* Verde do triângulo de aviso */
  font-size: 26px;
  font-weight: bold;
}

.info-check-mark-green {
  color: #38a169;
  font-size: 28px;
  font-weight: bold;
}

.modal-form-content {
  width: 100%;
  display: flex;
  flex-direction: column;
  text-align: left;
}

.popup-actions-row {
  display: flex;
  gap: 12px;
  width: 100%;
}

.popup-btn {
  flex: 1;
  height: 44px;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s;
}

/* Botão outline verde (Cancelar) */
.btn-outline-green {
  background-color: transparent;
  border: 1px solid #38a169;
  color: #38a169;
}
.btn-outline-green:hover {
  background-color: #f0fdf4;
}

/* Botão preenchido verde (Criar/Fechar) */
.btn-fill-green {
  background-color: #38a169;
  border: 1px solid #38a169;
  color: #ffffff;
}
.btn-fill-green:hover {
  background-color: #2f855a;
}

/* ==========================================
   DROPDOWNS DO MODAL (Estilizado)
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

.w-100 {
  width: 100%;
}
.mt-1 {
  margin-top: 4px;
}
.mt-3 {
  margin-top: 16px;
}
.mt-4 {
  margin-top: 24px;
}
.mb-4 {
  margin-bottom: 24px;
}
</style>
