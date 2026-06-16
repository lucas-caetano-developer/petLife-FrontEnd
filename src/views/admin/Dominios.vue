<template>
  <div class="admin-container">
    <header class="admin-header">
      <div class="header-info">
        <h1 class="fw-semibold size-24 primary-100">Domínios</h1>
        <p class="fw-regular size-14 neutral-80">Visualize os domínios do seu sistema.</p>
      </div>
    </header>

    <nav class="tabs-container">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        class="tab-btn"
        :class="{ active: currentTab === tab.id }"
        @click="mudarAba(tab.id)"
      >
        {{ tab.label }}
      </button>
    </nav>

    <div class="tab-sub-header mt-2">
      <p class="fw-regular size-14 neutral-80">{{ textoDescricaoAba }}</p>
      <button type="button" class="btn btn--primary btn-action-tab" @click="abrirModalCriar">
        {{ textoBotaoAcaoAba }}
      </button>
    </div>

    <section class="table-section">
      <div class="table-container">
        <table class="admin-table">
          <thead>
            <tr v-if="currentTab === 'GRUPOS'">
              <th>Nome do Grupo</th>
              <th>Margem de Lucro (%)</th>
              <th style="text-align: center">Status</th>
            </tr>
            <tr v-else-if="currentTab === 'FORNECEDORES'">
              <th>ID</th>
              <th>Razão Social / Nome Fantasia</th>
              <th style="text-align: center">Status</th>
            </tr>
            <tr v-else-if="currentTab === 'BANDEIRAS'">
              <th>Nome da Bandeira</th>
              <th style="text-align: center">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loadingGlobal">
              <td
                :colspan="currentTab === 'FORNECEDORES' ? 3 : currentTab === 'GRUPOS' ? 3 : 2"
                style="text-align: center; padding: 40px 0"
                class="neutral-80"
              >
                Carregando dados...
              </td>
            </tr>
            <tr v-else-if="dadosPaginados.length === 0">
              <td
                :colspan="currentTab === 'FORNECEDORES' ? 3 : currentTab === 'GRUPOS' ? 3 : 2"
                style="text-align: center; padding: 40px 0"
                class="neutral-80"
              >
                Nenhum registro encontrado nesta categoria.
              </td>
            </tr>
            <tr v-else v-for="item in dadosPaginados" :key="item.id">
              <template v-if="currentTab === 'GRUPOS'">
                <td class="fw-regular size-14 neutral-80">{{ item.nome }}</td>
                <td class="fw-regular size-14 neutral-80">
                  {{ item.percentualMargem ?? item.margemLucro ?? 0 }}%
                </td>
              </template>

              <template v-else-if="currentTab === 'FORNECEDORES'">
                <td class="fw-regular size-14 neutral-80">{{ item.id || '-' }}</td>
                <td class="fw-regular size-14 neutral-80">
                  {{ item.razaoSocial || item.nomeFantasia || item.nome }}
                </td>
              </template>

              <template v-else-if="currentTab === 'BANDEIRAS'">
                <td class="fw-regular size-14 neutral-80">{{ item.nome }}</td>
              </template>

              <td>
                <div style="display: flex; align-items: center; justify-content: center; gap: 16px">
                  <span
                    :class="[
                      'fw-semibold size-14',
                      item.status === 'ATIVO' || item.status === true || !item.status
                        ? 'success'
                        : 'danger',
                    ]"
                  >
                    {{
                      item.status === 'ATIVO' || item.status === true || !item.status
                        ? 'Ativo'
                        : 'Inativo'
                    }}
                  </span>
                  <label class="switch-container">
                    <input
                      type="checkbox"
                      class="switch-input"
                      :checked="item.status === 'ATIVO' || item.status === true || !item.status"
                      @click.prevent="abrirModalStatus(item)"
                    />
                    <span class="switch-track"></span>
                  </label>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer class="table-pagination-wrapper" v-if="estadoTabela.dados.length > 0">
        <div class="pagination-container">
          <span class="fw-regular size-14 neutral-100">
            Mostrando {{ pad(dadosPaginados.length) }} de {{ pad(estadoTabela.dados.length) }}
          </span>
          <div class="pagination-controls">
            <button
              type="button"
              class="page-arrow"
              :disabled="estadoTabela.page <= 1"
              @click="estadoTabela.page--"
            >
              &#9664;
            </button>
            <button
              type="button"
              v-for="i in totalPaginas"
              :key="i"
              :class="['page-num', i === estadoTabela.page ? 'page-num--active' : '']"
              @click="estadoTabela.page = i"
            >
              {{ i }}
            </button>
            <button
              type="button"
              class="page-arrow"
              :disabled="estadoTabela.page >= totalPaginas"
              @click="estadoTabela.page++"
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
      @click.self="showModalCriar = false"
    >
      <div class="modal-box creation-popup-box">
        <div class="modal-icon-green">
          <span class="info-exclamation-mark-green">!</span>
        </div>

        <h2 class="modal__title mt-3">{{ tituloModalCriar }}</h2>
        <p class="modal__description neutral-80 size-14 text-center mt-1 mb-4">
          {{ descricaoModalCriar }}
        </p>

        <div class="modal-form-content">
          <div class="field">
            <div class="field__label-container">
              <label class="field__label">Nome <span class="danger">*</span></label>
            </div>
            <input
              type="text"
              class="input"
              v-model="novoRegistro.nome"
              :placeholder="placeholderNome"
            />
          </div>

          <div class="field mt-3" v-if="currentTab === 'GRUPOS'">
            <div class="field__label-container">
              <label class="field__label">Margem % <span class="danger">*</span></label>
            </div>
            <input
              type="number"
              class="input"
              v-model="novoRegistro.margem"
              placeholder="Ex: 30"
              min="0"
            />
          </div>
        </div>

        <div class="modal__footer popup-actions-row mt-4">
          <button
            type="button"
            class="btn btn--lg btn-outline-green popup-btn"
            @click="showModalCriar = false"
            :disabled="isProcessing"
          >
            Cancelar
          </button>
          <button
            type="button"
            class="btn btn--lg btn-fill-green popup-btn"
            @click="criarRegistroApi"
            :disabled="isProcessing"
          >
            {{ isProcessing ? 'Aguarde...' : textoBotaoConfirmarCriacao }}
          </button>
        </div>
      </div>
    </div>

    <div
      class="modal-overlay"
      :class="{ 'modal-overlay--open': showModalSucessoCriar }"
      @click.self="showModalSucessoCriar = false"
    >
      <div class="modal-box creation-popup-box">
        <div class="modal-icon-green">
          <span class="info-check-mark-green">✓</span>
        </div>

        <h2 class="modal__title mt-3">{{ tituloModalSucessoCriar }}</h2>
        <p class="modal__description neutral-80 size-14 text-center mt-1 mb-4 line-height-md">
          {{ descricaoModalSucessoCriar }}
        </p>

        <div class="modal__footer popup-actions-row w-100">
          <button
            type="button"
            class="btn btn--lg btn-fill-green popup-btn w-100"
            @click="showModalSucessoCriar = false"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>

    <div
      class="modal-overlay"
      :class="{ 'modal-overlay--open': showModalStatus }"
      @click.self="showModalStatus = false"
    >
      <div class="modal-box creation-popup-box">
        <div :class="isAcaoInativar ? 'modal-icon-red' : 'modal-icon-green'">
          <span
            :class="isAcaoInativar ? 'info-exclamation-mark-red' : 'info-exclamation-mark-green'"
            >!</span
          >
        </div>

        <h2 class="modal__title mt-3">{{ tituloModalStatus }}</h2>
        <p class="modal__description neutral-80 size-14 text-center mt-1 mb-4 line-height-md">
          Você tem certeza que deseja {{ isAcaoInativar ? 'inativar' : 'ativar' }}
          {{ preposicaoDominio }} "<span class="fw-semibold">{{
            registroSelecionado?.nome ||
            registroSelecionado?.nomeFantasia ||
            registroSelecionado?.razaoSocial
          }}</span
          >"?
        </p>

        <div class="modal__footer popup-actions-row mt-4">
          <button
            type="button"
            :class="[
              'btn btn--lg popup-btn',
              isAcaoInativar ? 'btn-outline-red' : 'btn-outline-green',
            ]"
            @click="showModalStatus = false"
            :disabled="isProcessing"
          >
            Não
          </button>
          <button
            type="button"
            :class="['btn btn--lg popup-btn', isAcaoInativar ? 'btn-fill-red' : 'btn-fill-green']"
            @click="confirmarMudancaStatusApi"
            :disabled="isProcessing"
          >
            {{ isProcessing ? 'Aguarde...' : 'Sim' }}
          </button>
        </div>
      </div>
    </div>

    <div
      class="modal-overlay"
      :class="{ 'modal-overlay--open': showModalSucessoStatus }"
      @click.self="showModalSucessoStatus = false"
    >
      <div class="modal-box creation-popup-box">
        <div class="modal-icon-green">
          <span class="info-check-mark-green">✓</span>
        </div>

        <h2 class="modal__title mt-3">{{ tituloModalSucessoStatus }}</h2>
        <p class="modal__description neutral-80 size-14 text-center mt-1 mb-4 line-height-md">
          O {{ nomeEntidadeDisplay }} foi {{ isAcaoInativar ? 'inativado' : 'ativado' }} com
          sucesso.
        </p>

        <div class="modal__footer popup-actions-row w-100">
          <button
            type="button"
            class="btn btn--lg btn-fill-green popup-btn w-100"
            @click="showModalSucessoStatus = false"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'

import { FornecedorController } from '@/controllers/admin/fornecedor.controller.ts'
import { GrupoPrecificacaoController } from '@/controllers/admin/grupo-precificacao.controller.ts'
import { BandeiraCartaoController } from '@/controllers/admin/bandeira-cartao.controller.ts'

const loadingGlobal = ref(false)
const isProcessing = ref(false)

const currentTab = ref('GRUPOS')

const tabs = [
  { id: 'GRUPOS', label: 'Grupo de precificações' },
  { id: 'FORNECEDORES', label: 'Fornecedores' },
  { id: 'BANDEIRAS', label: 'Bandeiras de cartão' },
]

const mudarAba = (idAba: string) => {
  currentTab.value = idAba
  estadoTabela.page = 1 
  carregarDados()
}

const estadoTabela = reactive({
  page: 1,
  size: 10,
  dados: [] as any[],
})

const dadosPaginados = computed(() => {
  const inicio = (estadoTabela.page - 1) * estadoTabela.size
  const fim = inicio + estadoTabela.size
  return estadoTabela.dados.slice(inicio, fim)
})

const totalPaginas = computed(() => {
  return Math.ceil(estadoTabela.dados.length / estadoTabela.size) || 1
})

const pad = (num: number) => String(num).padStart(2, '0')

const textoDescricaoAba = computed(() => {
  if (currentTab.value === 'GRUPOS')
    return 'Visualize os grupos de precificações cadastrados no seu sistema.'
  if (currentTab.value === 'FORNECEDORES')
    return 'Visualize os fornecedores cadastrados no seu sistema.'
  return 'Visualize as bandeiras cadastradas no seu sistema.'
})

const textoBotaoAcaoAba = computed(() => {
  if (currentTab.value === 'GRUPOS') return 'Criar novo grupo'
  if (currentTab.value === 'FORNECEDORES') return 'Adicionar novo fornecedor'
  return 'Adicionar nova bandeira'
})

const tituloModalCriar = computed(() => textoBotaoAcaoAba.value)

const textoBotaoConfirmarCriacao = computed(() =>
  currentTab.value === 'GRUPOS' ? 'Criar' : 'Adicionar',
)

const descricaoModalCriar = computed(() => {
  if (currentTab.value === 'GRUPOS') return 'Insira os dados do grupo de precificação.'
  if (currentTab.value === 'FORNECEDORES') return 'Insira a Razão Social ou Nome Fantasia.'
  return 'Insira o nome da bandeira.'
})

const placeholderNome = computed(() => {
  if (currentTab.value === 'GRUPOS') return 'Insira o nome do grupo'
  if (currentTab.value === 'FORNECEDORES') return 'Ex: PetShop Distribuidora S.A'
  return 'Ex: Mastercard'
})

const tituloModalSucessoCriar = computed(() => {
  if (currentTab.value === 'GRUPOS') return 'Grupo criado!'
  if (currentTab.value === 'FORNECEDORES') return 'Fornecedor criado!'
  return 'Bandeira criada!'
})

const descricaoModalSucessoCriar = computed(() => {
  if (currentTab.value === 'GRUPOS')
    return 'O grupo de precificação foi registrado no sistema com sucesso.'
  if (currentTab.value === 'FORNECEDORES')
    return 'O fornecedor foi registrado no sistema com sucesso.'
  return 'A bandeira foi registrada no sistema com sucesso.'
})

const preposicaoDominio = computed(() =>
  currentTab.value === 'BANDEIRAS'
    ? 'a bandeira'
    : currentTab.value === 'GRUPOS'
      ? 'o grupo'
      : 'o fornecedor',
)

const nomeEntidadeDisplay = computed(() =>
  currentTab.value === 'BANDEIRAS'
    ? 'bandeira'
    : currentTab.value === 'GRUPOS'
      ? 'grupo de precificação'
      : 'fornecedor',
)

const showModalCriar = ref(false)
const showModalSucessoCriar = ref(false)

const novoRegistro = reactive({
  nome: '',
  margem: '',
})

const abrirModalCriar = () => {
  novoRegistro.nome = ''
  novoRegistro.margem = ''
  showModalCriar.value = true
}

const criarRegistroApi = async () => {
  if (!novoRegistro.nome.trim()) {
    alert('O nome é obrigatório.')
    return
  }

  if (currentTab.value === 'GRUPOS' && !novoRegistro.margem) {
    alert('A margem de lucro é obrigatória para o grupo.')
    return
  }

  isProcessing.value = true

  try {
    let result: any = { success: false }

    if (currentTab.value === 'FORNECEDORES') {
      result = await FornecedorController.create({
        nomeFantasia: novoRegistro.nome,
        razaoSocial: novoRegistro.nome,
        status: 'ATIVO',
      })
    } else if (currentTab.value === 'GRUPOS') {
      result = await GrupoPrecificacaoController.create({
        nome: novoRegistro.nome,
        percentualMargem: Number(novoRegistro.margem),
      })
    } else if (currentTab.value === 'BANDEIRAS') {
      result = await BandeiraCartaoController.create({
        nome: novoRegistro.nome,
      })
    }

    if (result.success) {
      showModalCriar.value = false
      showModalSucessoCriar.value = true
      await carregarDados()
    } else {
      alert(result.message || 'Erro ao criar registro.')
    }
  } catch (error) {
    console.error(error)
  } finally {
    isProcessing.value = false
  }
}

const showModalStatus = ref(false)
const showModalSucessoStatus = ref(false)
const registroSelecionado = ref<any>(null)
const isAcaoInativar = ref(false)

const tituloModalStatus = computed(() => {
  const acao = isAcaoInativar.value ? 'Inativar' : 'Ativar'
  const entidade =
    currentTab.value === 'BANDEIRAS'
      ? 'bandeira'
      : currentTab.value === 'GRUPOS'
        ? 'grupo'
        : 'fornecedor'
  return `${acao} ${entidade}`
})

const tituloModalSucessoStatus = computed(() => {
  const acao = isAcaoInativar.value ? 'inativado!' : 'ativado!'
  const entidade =
    currentTab.value === 'BANDEIRAS'
      ? 'Bandeira'
      : currentTab.value === 'GRUPOS'
        ? 'Grupo'
        : 'Fornecedor'

  const acaoCorreta =
    entidade === 'Bandeira' && isAcaoInativar.value
      ? 'inativada!'
      : entidade === 'Bandeira' && !isAcaoInativar.value
        ? 'ativada!'
        : acao
  return `${entidade} ${acaoCorreta}`
})

const abrirModalStatus = (item: any) => {
  registroSelecionado.value = item
  isAcaoInativar.value = item.status === 'ATIVO' || item.status === true || !item.status
  showModalStatus.value = true
}

const confirmarMudancaStatusApi = async () => {
  if (!registroSelecionado.value) return
  isProcessing.value = true

  const novoStatus = isAcaoInativar.value ? 'INATIVO' : 'ATIVO'

  try {
    let result: any = { success: false }

    if (currentTab.value === 'FORNECEDORES') {
      result = await FornecedorController.update(registroSelecionado.value.id, {
        ...registroSelecionado.value,
        status: novoStatus,
      })
    } else if (currentTab.value === 'GRUPOS') {
      result = await GrupoPrecificacaoController.update(registroSelecionado.value.id, {
        ...registroSelecionado.value,
        status: novoStatus,
      })
    } else if (currentTab.value === 'BANDEIRAS') {
      result = await BandeiraCartaoController.update(registroSelecionado.value.id, {
        ...registroSelecionado.value,
        status: novoStatus,
      })
    }

    if (result.success) {
      showModalStatus.value = false
      showModalSucessoStatus.value = true
      await carregarDados()
    } else {
      alert(result.message || 'Erro ao alterar o status.')
    }
  } catch (error) {
    console.error(error)
  } finally {
    isProcessing.value = false
  }
}

const carregarDados = async () => {
  loadingGlobal.value = true
  try {
    let result: any = { success: false, data: [] }

    if (currentTab.value === 'FORNECEDORES') {
      result = await FornecedorController.list()
    } else if (currentTab.value === 'GRUPOS') {
      result = await GrupoPrecificacaoController.list()
    } else if (currentTab.value === 'BANDEIRAS') {
      result = await BandeiraCartaoController.list()
    }

    if (result.success) {
      estadoTabela.dados = Array.isArray(result.data) ? result.data : []
    } else {
      estadoTabela.dados = []
    }
  } catch (error) {
    console.error('Erro ao buscar domínios', error)
  } finally {
    loadingGlobal.value = false
  }
}

onMounted(() => {
  carregarDados()
})
</script>

<style scoped>
.admin-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 24px;
  margin-top: 48px;
}

.admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-info h1,
.header-info p {
  margin: 0;
  line-height: 1.2;
}

/* ==========================================
   TABS DE NAVEGAÇÃO 
========================================== */
.tabs-container {
  display: flex;
  flex-direction: row;
  border-bottom: 1px solid var(--neutral-20);
  margin-top: 16px;
}

.tab-btn {
  flex: 1;
  background: none;
  border: none;
  border-bottom: 3px solid transparent;
  padding: 16px;
  font-size: 14px;
  font-weight: 500;
  color: var(--neutral-80);
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-btn:hover {
  background-color: var(--white-gray);
  color: var(--primary-100);
}

.tab-btn.active {
  background-color: #e2e8f0;
  border-bottom: 3px solid var(--primary-100);
  color: var(--primary-100);
  font-weight: 600;
  border-radius: 8px 8px 0 0;
}

.tab-sub-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.btn-action-tab {
  height: 44px;
  padding: 0 24px;
}

/* ==========================================
   TABELAS PADRÃO
========================================== */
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

.admin-table th:last-child {
  text-align: center;
}

.admin-table td {
  padding: 16px 24px;
  border-bottom: 1px solid var(--secondary-40);
  vertical-align: middle;
  text-align: left;
}

.admin-table td:last-child {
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

.success {
  color: #2f855a;
}
.danger {
  color: #e53e3e;
}

/* ==========================================
   SWITCH DE STATUS
========================================== */
.switch-container {
  display: inline-block;
  position: relative;
  width: 44px;
  height: 24px;
  cursor: pointer;
}

.switch-input {
  opacity: 0;
  width: 0;
  height: 0;
}

.switch-track {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--neutral-40);
  border-radius: 24px;
  transition: 0.3s;
}

.switch-track:before {
  position: absolute;
  content: '';
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  border-radius: 50%;
  transition: 0.3s;
}

.switch-input:checked + .switch-track {
  background-color: #38a169; /* Verde sucesso */
}

.switch-input:checked + .switch-track:before {
  transform: translateX(20px);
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
   MODAIS (VERDE E VERMELHO)
========================================== */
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
  width: 380px;
  padding: 32px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0px 10px 25px rgba(0, 0, 0, 0.08);
}

/* Cores dos Ícones Superiores */
.modal-icon-green {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background-color: #e6f4ea;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-icon-red {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background-color: #fee2e2;
  display: flex;
  align-items: center;
  justify-content: center;
}

.info-exclamation-mark-green {
  color: #38a169;
  font-size: 26px;
  font-weight: bold;
}
.info-check-mark-green {
  color: #38a169;
  font-size: 28px;
  font-weight: bold;
}
.info-exclamation-mark-red {
  color: #e53e3e;
  font-size: 26px;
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

/* Botões Verdes */
.btn-outline-green {
  background-color: transparent;
  border: 1px solid #38a169;
  color: #38a169;
}
.btn-outline-green:hover {
  background-color: #f0fdf4;
}
.btn-fill-green {
  background-color: #38a169;
  border: 1px solid #38a169;
  color: #ffffff;
}
.btn-fill-green:hover {
  background-color: #2f855a;
}

/* Botões Vermelhos */
.btn-outline-red {
  background-color: transparent;
  border: 1px solid #e53e3e;
  color: #e53e3e;
}
.btn-outline-red:hover {
  background-color: #fef2f2;
}
.btn-fill-red {
  background-color: #e53e3e;
  border: 1px solid #e53e3e;
  color: #ffffff;
}
.btn-fill-red:hover {
  background-color: #c53030;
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
.mb-4 {
  margin-bottom: 24px;
}
.line-height-md {
  line-height: 1.4;
}
</style>
