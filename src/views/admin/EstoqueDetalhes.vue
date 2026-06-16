<template>
  <div class="admin-container">
    <button type="button" class="btn-voltar" @click="voltar">
      <img
        src="/src/assets/icons/arrow-left-secondary.svg"
        alt="Voltar"
        style="width: 16px; height: 16px"
      />
      Voltar
    </button>

    <div v-if="loadingGlobal" class="text-center py-5 neutral-80 size-16">
      Carregando detalhes do estoque...
    </div>

    <div v-else-if="estoqueItem">
      <header class="admin-header">
        <div class="header-info">
          <h1 class="fw-semibold size-24 primary-100">Detalhes do Estoque</h1>
          <p class="fw-regular size-14 neutral-80 mt-1">
            <span class="fw-semibold neutral-100">{{ estoqueItem.produto?.codigo || '-' }}</span> -
            {{ estoqueItem.produto?.nome || 'Produto desconhecido' }}
            <span v-if="estoqueItem.tamanho"> | Tamanho: {{ estoqueItem.tamanho }}</span>
            <span v-if="estoqueItem.volume"> | Volume: {{ estoqueItem.volume }}</span>
          </p>
        </div>

        <div class="header-stats">
          <div class="stat-box">
            <span class="size-12 neutral-60 fw-medium uppercase">Valor de Venda</span>
            <span class="size-20 success fw-bold">{{
              formatarMoeda(estoqueItem.saldo?.valorVendaAtual)
            }}</span>
          </div>
          <div class="stat-box">
            <span class="size-12 neutral-60 fw-medium uppercase">Qtd. Disponível</span>
            <span class="size-20 primary-100 fw-bold">{{
              estoqueItem.saldo?.quantidadeDisponivel ?? '0'
            }}</span>
          </div>
          <div class="stat-box">
            <span class="size-12 neutral-60 fw-medium uppercase">Qtd. Reservada</span>
            <span class="size-20 warning fw-bold">{{
              estoqueItem.saldo?.quantidadeReservada ?? '0'
            }}</span>
          </div>
        </div>
      </header>

      <div class="tabs-wrapper mt-4">
        <button
          class="tab-btn"
          :class="{ 'tab-btn--active': activeTab === 'lotes' }"
          @click="activeTab = 'lotes'"
        >
          Lotes em Estoque
        </button>
        <button
          class="tab-btn"
          :class="{ 'tab-btn--active': activeTab === 'movimentacoes' }"
          @click="activeTab = 'movimentacoes'"
        >
          Extrato de Movimentações
        </button>
      </div>

      <section v-show="activeTab === 'lotes'" class="tab-content mt-4">
        <div class="table-container">
          <table class="admin-table">
            <thead>
              <tr>
                <th style="text-align: left">Entrada</th>
                <th style="text-align: left">Fornecedor</th>
                <th style="text-align: center">Quantidade</th>
                <th style="text-align: left">Valor de Custo</th>
                <th style="text-align: left">Data de Validade</th>
                <th style="text-align: left">Data de Registro</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!estoqueItem.entradas || estoqueItem.entradas.length === 0">
                <td colspan="6" class="text-center py-5 neutral-80">
                  Nenhum lote registrado para este item.
                </td>
              </tr>
              <tr v-else v-for="lote in estoqueItem.entradas" :key="lote.id">
                <td class="fw-semibold size-14 neutral-100" style="text-align: left">
                  {{
                    lote.codigoEntrada || (lote.entradaEstoque && lote.entradaEstoque.codigo) || '-'
                  }}
                </td>
                <td class="fw-regular size-14 neutral-80" style="text-align: left">
                  {{
                    lote.fornecedor ||
                    (lote.entradaEstoque && lote.entradaEstoque.fornecedor?.nomeFantasia) ||
                    '-'
                  }}
                </td>
                <td class="fw-regular size-14 neutral-80" style="text-align: center">
                  {{ lote.quantidade || '0' }}
                </td>
                <td class="fw-regular size-14 neutral-80" style="text-align: left">
                  {{ lote.valorCustoFormatado || formatarMoeda(lote.valorCusto) }}
                </td>
                <td class="fw-regular size-14 neutral-80" style="text-align: left">
                  <span
                    v-if="!lote.dataValidade || lote.dataValidade === 'Sem Validade'"
                    class="neutral-60"
                  >
                    Sem validade
                  </span>
                  <span v-else :class="{ 'danger fw-medium': isVencido(lote.dataValidade) }">
                    {{ formatarData(lote.dataValidade) }}
                  </span>
                </td>
                <td class="fw-regular size-14 neutral-80" style="text-align: left">
                  {{ formatarData(lote.entradaEstoque?.dataEntrada || lote.dataRegistro) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section v-show="activeTab === 'movimentacoes'" class="tab-content mt-4">
        <div class="timeline-filter-wrapper mb-3">
          <div
            class="input-group input-group--search"
            style="
              max-width: 320px;
              border: 1px solid var(--neutral-20);
              border-radius: 8px;
              background: white;
              height: 40px;
              display: flex;
              align-items: center;
              padding: 0 16px;
            "
          >
            <input
              type="text"
              v-model="filtroTimeline"
              class="input input--search"
              placeholder="Filtrar por lote, motivo ou tipo..."
              style="
                border: none;
                outline: none;
                background: transparent;
                width: 100%;
                font-size: 14px;
              "
            />
            <img src="/src/assets/icons/search-secondary.svg" class="icon icon--sm" />
          </div>
        </div>

        <div v-if="loadingMovimentacoes" class="text-center py-5 neutral-80 size-14">
          Carregando movimentações...
        </div>
        <div
          v-else-if="movimentacoes.length === 0"
          class="text-center py-5 neutral-80 size-14 table-container"
        >
          Nenhuma movimentação registrada para este item.
        </div>
        <div
          v-else-if="movimentacoesFiltradas.length === 0"
          class="text-center py-5 neutral-80 size-14 table-container"
        >
          Sua busca não encontrou nenhuma movimentação.
        </div>
        <div v-else class="timeline-container table-container">
          <div v-for="(mov, index) in movimentacoesFiltradas" :key="mov.id" class="timeline-item">
            <div class="timeline-datetime">
              <span class="fw-semibold size-14 neutral-100">{{ mov.dataMovimentacao }}</span>
              <span class="fw-regular size-12 neutral-60">às {{ mov.dataHora }}</span>
            </div>

            <div class="timeline-divider">
              <div class="timeline-dot" :class="getCorBadgeClass(mov.tipoBadge?.cor)"></div>
              <div class="timeline-line" v-if="index !== movimentacoesFiltradas.length - 1"></div>
            </div>

            <div class="timeline-content">
              <div class="timeline-header">
                <span
                  class="badge-tipo size-12 fw-bold"
                  :class="getCorBadgeClass(mov.tipoBadge?.cor)"
                >
                  {{ mov.tipoBadge?.texto || mov.tipo }}
                </span>
                <span class="fw-bold size-16" :class="getCorTextoClass(mov.tipoBadge?.cor)">
                  {{ mov.tipo === 'SAIDA' ? '-' : '+' }} {{ mov.quantidade }} un.
                </span>
              </div>
              <p class="size-14 neutral-80 mt-1">
                {{ mov.motivo }}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>

    <div v-else class="text-center py-5 neutral-80 size-16">Item de estoque não encontrado.</div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { EstoqueController } from '@/controllers/admin/estoque.controller'

const route = useRoute()
const router = useRouter()
const estoqueId = route.params.id as string

const loadingGlobal = ref(false)
const loadingMovimentacoes = ref(false)
const activeTab = ref<'lotes' | 'movimentacoes'>('lotes')
const filtroTimeline = ref('')

const estoqueItem = ref<any>(null)
const movimentacoes = ref<any[]>([])

onMounted(async () => {
  if (!estoqueId) {
    alert('ID do estoque não informado.')
    voltar()
    return
  }

  await carregarDetalhes()
  await carregarMovimentacoes()
})

const voltar = () => {
  router.push('/admin/estoque/listagem')
}

const carregarDetalhes = async () => {
  loadingGlobal.value = true
  try {
    const result = await EstoqueController.consultarAvancado({ variacaoId: estoqueId })
    if (result.success && result.data && result.data.length > 0) {
      estoqueItem.value = result.data[0]
    } else {
      alert('Item não encontrado.')
      voltar()
    }
  } catch (error) {
    console.error(error)
  } finally {
    loadingGlobal.value = false
  }
}

const carregarMovimentacoes = async () => {
  loadingMovimentacoes.value = true
  try {
    const result = await EstoqueController.listarMovimentacoes({ variacaoId: estoqueId })
    if (result.success && result.data) {
      movimentacoes.value = result.data
    }
  } catch (error) {
    console.error(error)
  } finally {
    loadingMovimentacoes.value = false
  }
}

const movimentacoesFiltradas = computed(() => {
  if (!filtroTimeline.value) return movimentacoes.value

  const termo = filtroTimeline.value.toLowerCase()
  return movimentacoes.value.filter((mov: any) => {
    const motivoMatches = mov.motivo && mov.motivo.toLowerCase().includes(termo)
    const tipoMatches = mov.tipo && mov.tipo.toLowerCase().includes(termo)
    const dataMatches = mov.dataMovimentacao && mov.dataMovimentacao.includes(termo)
    return motivoMatches || tipoMatches || dataMatches
  })
})

const formatarMoeda = (valor: any) => {
  if (valor === null || valor === undefined) return '-'
  const numero = typeof valor === 'string' ? parseFloat(valor) : valor
  if (isNaN(numero)) return '-'
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(numero)
}

const formatarData = (dataStr: string) => {
  if (!dataStr || dataStr === 'Sem Validade' || dataStr === 'N/A') return dataStr

  const data = new Date(dataStr)
  const dataAjustada = new Date(data.getTime() + data.getTimezoneOffset() * 60000)
  return isNaN(dataAjustada.getTime()) ? dataStr : dataAjustada.toLocaleDateString('pt-BR')
}

const isVencido = (dataStr: string) => {
  if (!dataStr || dataStr === 'Sem Validade') return false
  const dataValidade = new Date(dataStr)
  const dataValidadeAjustada = new Date(
    dataValidade.getTime() + dataValidade.getTimezoneOffset() * 60000,
  )

  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)

  return dataValidadeAjustada < hoje
}

const getCorBadgeClass = (cor: string) => {
  switch (cor) {
    case 'green':
      return 'bg-success-soft text-success'
    case 'red':
      return 'bg-danger-soft text-danger'
    case 'orange':
      return 'bg-warning-soft text-warning'
    default:
      return 'bg-neutral-20 text-neutral-80'
  }
}

const getCorTextoClass = (cor: string) => {
  switch (cor) {
    case 'green':
      return 'success'
    case 'red':
      return 'danger'
    case 'orange':
      return 'warning'
    default:
      return 'neutral-100'
  }
}
</script>

<style scoped>
.admin-container {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.btn-voltar {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: transparent;
  border: none;
  color: var(--primary-100);
  font-weight: var(--font-medium);
  font-size: 14px;
  cursor: pointer;
  padding: 0;
  margin-bottom: 16px;
  width: max-content;
  transition: opacity 0.2s;
}
.btn-voltar:hover {
  opacity: 0.7;
}

.admin-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 8px;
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

/* Box de Estatísticas no Topo */
.header-stats {
  display: flex;
  gap: 16px;
}
.stat-box {
  display: flex;
  flex-direction: column;
  background-color: var(--white);
  border: 1px solid var(--neutral-20);
  border-radius: 8px;
  padding: 12px 24px;
  min-width: 120px;
}
.uppercase {
  text-transform: uppercase;
}

/* ==========================================
   TABS
========================================== */
.tabs-wrapper {
  display: flex;
  border-bottom: 2px solid var(--neutral-20);
  gap: 32px;
}
.tab-btn {
  background: none;
  border: none;
  padding: 12px 0;
  font-family: var(--font-family-base);
  font-size: 16px;
  font-weight: var(--font-medium);
  color: var(--neutral-60);
  cursor: pointer;
  position: relative;
  transition: color 0.2s;
}
.tab-btn:hover {
  color: var(--primary-100);
}
.tab-btn--active {
  color: var(--primary-100);
}
.tab-btn--active::after {
  content: '';
  position: absolute;
  bottom: -2px; /* Cobre a borda da div pai */
  left: 0;
  width: 100%;
  height: 2px;
  background-color: var(--primary-100);
}

/* ==========================================
   TABELAS E CONTAINERS
========================================== */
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
  white-space: nowrap;
}
.admin-table td {
  padding: 16px 24px;
  border-bottom: 1px solid var(--secondary-40);
  vertical-align: middle;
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

/* ==========================================
   TIMELINE (EXTRATO) E FILTROS
========================================== */
.timeline-filter-wrapper {
  display: flex;
  justify-content: flex-end;
}

.timeline-container {
  display: flex;
  flex-direction: column;
  padding: 32px 24px;
}

.timeline-item {
  display: flex;
  min-height: 80px;
}

.timeline-datetime {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  width: 120px;
  padding-right: 24px;
  padding-top: 4px;
}

.timeline-divider {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 24px;
}

.timeline-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  margin-top: 6px;
  z-index: 2;
  box-shadow: 0 0 0 4px var(--white); /* Para dar um respiro visual */
}

.timeline-line {
  flex: 1;
  width: 2px;
  background-color: var(--neutral-20);
  margin-top: -8px;
  margin-bottom: -16px;
  z-index: 1;
}

.timeline-content {
  flex: 1;
  background-color: #f8fafc;
  border: 1px solid var(--neutral-20);
  border-radius: 8px;
  padding: 16px;
  margin-left: 24px;
  margin-bottom: 24px; /* Espaço para o próximo item */
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.badge-tipo {
  padding: 4px 12px;
  border-radius: 16px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Utilitários de Cor para Timeline */
.bg-success-soft {
  background-color: #d1fae5;
}
.text-success {
  color: #2f855a;
}
.success {
  color: #2f855a;
}

.bg-danger-soft {
  background-color: #fee2e2;
}
.text-danger {
  color: #e53e3e;
}
.danger {
  color: #e53e3e;
}

.bg-warning-soft {
  background-color: #fef3c7;
}
.text-warning {
  color: #d97706;
}
.warning {
  color: #d97706;
}

/* Utilitários Extras */
.text-center {
  text-align: center;
}
.py-5 {
  padding-top: 40px;
  padding-bottom: 40px;
}
.mt-1 {
  margin-top: 4px;
}
.mt-4 {
  margin-top: 24px;
}
.mb-3 {
  margin-bottom: 12px;
}
</style>
