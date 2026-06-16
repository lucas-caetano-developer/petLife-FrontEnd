<template>
  <div class="admin-container">
    <div class="back-link-wrapper">
      <button type="button" class="btn-voltar" @click="voltar">
        <img src="../../assets/icons/arrow-left-secondary.svg" alt="Voltar" class="icon icon--sm" />
        Voltar
      </button>
    </div>

    <div v-if="loading" class="text-center py-5 neutral-80 size-16">
      Carregando detalhes do cliente...
    </div>

    <div v-else-if="cliente">
      <header class="admin-header">
        <div class="header-info">
          <h1 class="fw-semibold size-24 primary-100">Detalhes do cliente</h1>
          <p class="fw-regular size-14 neutral-80">
            Visualize os dados e transações do cliente #{{ cliente.codigo }}
          </p>
        </div>
      </header>

      <section class="details-card mt-4">
        <div class="details-section">
          <div class="details-section-header">
            <h2 class="fw-semibold size-20">Dados pessoais e contato</h2>
            <span
              :class="[
                'fw-semibold size-18',
                cliente.status === 'ATIVO' || cliente.status === true ? 'primary-100' : 'danger',
              ]"
            >
              {{ cliente.status === 'ATIVO' || cliente.status === true ? 'ATIVO' : 'INATIVO' }}
            </span>
          </div>

          <div class="personal-data-grid mt-4">
            <div class="data-item">
              <span class="fw-semibold size-16 neutral-100">Nome completo:</span>
              <span class="fw-regular size-16 neutral-80">{{ cliente.nome || '-' }}</span>
            </div>

            <div class="data-item">
              <span class="fw-semibold size-16 neutral-100">Data de nascimento:</span>
              <span class="fw-regular size-16 neutral-80">{{
                formatarDataCurta(cliente.dataNascimento)
              }}</span>
            </div>

            <div class="data-item">
              <span class="fw-semibold size-16 neutral-100">E-mail:</span>
              <span class="fw-regular size-16 neutral-80">{{ cliente.email || '-' }}</span>
            </div>

            <div class="data-item">
              <span class="fw-semibold size-16 neutral-100">Gênero:</span>
              <span class="fw-regular size-16 neutral-80">{{ cliente.genero || '-' }}</span>
            </div>

            <div class="data-item">
              <span class="fw-semibold size-16 neutral-100">Ranking:</span>
              <span class="fw-regular size-16 neutral-80">{{
                formatarRanking(cliente.ranking)
              }}</span>
            </div>

            <div class="data-item">
              <span class="fw-semibold size-16 neutral-100">Telefone:</span>
              <span class="fw-regular size-16 neutral-80">{{
                formatarTelefonePrincipal(cliente.telefones)
              }}</span>
            </div>
          </div>
        </div>

        <div class="details-section border-top mt-4 pt-4">
          <h2 class="fw-semibold size-20 mb-3">Endereços Cadastrados</h2>
          <div v-if="!cliente.enderecos?.length" class="neutral-60 size-14">
            Nenhum endereço cadastrado para este cliente.
          </div>
          <div v-else class="address-grid">
            <div v-for="end in cliente.enderecos" :key="end.id" class="address-card">
              <div class="address-card__header">
                <span class="badge-type size-12 fw-medium">{{ end.tipoEndereco }}</span>
                <span v-if="end.preferencial" class="badge-pref size-12 fw-medium"
                  >Preferencial</span
                >
              </div>
              <p class="fw-semibold size-15 neutral-100 mt-2">{{ end.nomeIdentificacao }}</p>
              <p class="size-14 neutral-80 mt-1">
                {{ end.tipoLogradouro }} {{ end.logradouro }}, Nº {{ end.numero }}
                <span v-if="end.bairro"> - {{ end.bairro }}</span>
              </p>
              <p class="size-14 neutral-80">
                CEP: {{ end.cep }} - {{ end.cidade?.nome }} / {{ end.cidade?.estado?.uf }}
              </p>
              <p v-if="end.observacoes" class="size-12 neutral-60 italic mt-1">
                Obs: {{ end.observacoes }}
              </p>
            </div>
          </div>
        </div>

        <div class="details-section border-top mt-4 pt-4">
          <h2 class="fw-semibold size-20 mb-3">Histórico de Transações</h2>

          <div v-if="loadingTransacoes" class="neutral-60 size-14">Carregando transações...</div>
          <div v-else-if="!transacoes.length" class="neutral-60 size-14">
            Nenhuma transação encontrada para este cliente.
          </div>
          <div v-else>
            <div class="table-container mt-3">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>ID Pedido</th>
                    <th>Data</th>
                    <th>Método</th>
                    <th>Detalhes</th>
                    <th>Valor</th>
                    <th>Status Pedido</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="t in transacoesExibidas" :key="t.id">
                    <td class="fw-semibold neutral-100">#{{ t.pedidoId }}</td>
                    <td>{{ formatarData(t.dataTransacao) }}</td>
                    <td>{{ formatarMetodo(t.metodo) }}</td>
                    <td>{{ t.identificador }}</td>
                    <td class="fw-semibold primary-100">{{ t.valorFormatado }}</td>
                    <td>
                      <span :class="['fw-bold size-12', getStatusColorClass(t.statusPedido)]">
                        {{ formatarStatus(t.statusPedido) }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <footer class="table-pagination-wrapper mt-3">
              <div class="pagination-container">
                <span class="fw-regular size-14 neutral-100">
                  Mostrando {{ pad(transacoesExibidas.length) }} de {{ pad(transacoes.length) }}
                </span>
                <div class="pagination-controls">
                  <button
                    type="button"
                    class="page-arrow"
                    :disabled="paginacaoTransacoes.page === 0"
                    @click="mudarPaginaTransacoes(paginacaoTransacoes.page - 1)"
                  >
                    &#9664;
                  </button>
                  <button
                    type="button"
                    v-for="i in totalPaginasTransacoes"
                    :key="i"
                    :class="[
                      'page-num',
                      i - 1 === paginacaoTransacoes.page ? 'page-num--active' : '',
                    ]"
                    @click="mudarPaginaTransacoes(i - 1)"
                  >
                    {{ i }}
                  </button>
                  <button
                    type="button"
                    class="page-arrow"
                    :disabled="paginacaoTransacoes.page >= totalPaginasTransacoes - 1"
                    @click="mudarPaginaTransacoes(paginacaoTransacoes.page + 1)"
                  >
                    &#9654;
                  </button>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </section>
    </div>

    <div v-else class="text-center py-5 neutral-80 size-16">
      Cliente não encontrado ou ID inválido.
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ClienteAdminController } from '@/controllers/admin/cliente-admin.controller'
import { TransacaoAdminController } from '@/controllers/admin/transacao-admin.controller'

const route = useRoute()
const router = useRouter()

const cliente = ref<any>(null)
const loading = ref(false)

const transacoes = ref<any[]>([])
const loadingTransacoes = ref(false)

const paginacaoTransacoes = reactive({
  page: 0,
  size: 5,
})

const clienteIdParam = route.params.id as string

onMounted(() => {
  if (clienteIdParam) {
    carregarDetalhes()
    carregarTransacoes()
  }
})

const voltar = () => {
  router.push('/admin/clientes/listagem')
}

const carregarDetalhes = async () => {
  loading.value = true
  const result = await ClienteAdminController.getById(clienteIdParam)
  if (result.success && result.data) {
    cliente.value = result.data
  } else {
    alert(result.message || 'Erro ao carregar detalhes.')
  }
  loading.value = false
}

const carregarTransacoes = async () => {
  loadingTransacoes.value = true
  const result = await TransacaoAdminController.getByCliente(clienteIdParam)

  if (result.success && result.data) {
    transacoes.value = result.data
  } else {
    transacoes.value = []
  }

  loadingTransacoes.value = false
}

const transacoesExibidas = computed(() => {
  const inicio = paginacaoTransacoes.page * paginacaoTransacoes.size
  return transacoes.value.slice(inicio, inicio + paginacaoTransacoes.size)
})

const totalPaginasTransacoes = computed(() => {
  return Math.ceil(transacoes.value.length / paginacaoTransacoes.size) || 1
})

const mudarPaginaTransacoes = (novaPagina: number) => {
  paginacaoTransacoes.page = novaPagina
}

const pad = (num: number) => String(num).padStart(2, '0')

const formatarRanking = (ranking: any) => {
  if (!ranking) return 'Sem rank'
  if (typeof ranking === 'string') return ranking
  return ranking.descricao || ranking.nome || 'Sem rank'
}

const formatarData = (dataStr: string) => {
  if (!dataStr) return '-'
  const data = new Date(dataStr)
  return isNaN(data.getTime())
    ? '-'
    : data.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
}

const formatarDataCurta = (dataStr: string) => {
  if (!dataStr) return '-'
  const data = new Date(dataStr)
  return isNaN(data.getTime()) ? dataStr : data.toLocaleDateString('pt-BR')
}

const formatarTelefonePrincipal = (telefones: any[]) => {
  if (!telefones || telefones.length === 0) return 'Não informado'
  const tel = telefones[0]
  const tipo = tel.tipoTelefone
    ? tel.tipoTelefone.charAt(0).toUpperCase() + tel.tipoTelefone.slice(1).toLowerCase()
    : ''
  return `(${tel.ddd}) ${tel.numero} ${tipo ? `(${tipo})` : ''}`
}

const formatarMetodo = (metodo: string) => {
  const mapeamento: Record<string, string> = {
    CARTAO_CREDITO: 'Cartão de Crédito',
    CUPOM_TROCA: 'Vale Troca',
    CUPOM_PROMOCIONAL: 'Cupom Promocional',
  }
  return mapeamento[metodo] || metodo
}

const formatarStatus = (status: string) => {
  if (!status) return '-'
  return status.replaceAll('_', ' ').toUpperCase()
}

const getStatusColorClass = (status: string) => {
  const s = status?.toUpperCase() || ''
  if (['ENTREGUE', 'FINALIZADO', 'APROVADO'].includes(s)) return 'success'
  if (['CANCELADO', 'REPROVADO'].includes(s)) return 'danger'
  if (['EM_TROCA', 'TROCA_AUTORIZADA', 'TROCA_SOLICITADA', 'TROCA_EM_ANALISE'].includes(s))
    return 'warning'
  return 'primary-100'
}
</script>

<style scoped>
.admin-container {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.back-link-wrapper {
  margin-bottom: 16px;
}

.btn-voltar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  background: none;
  border: none;
  color: var(--primary-100);
  cursor: pointer;
  font-size: 16px;
  font-weight: 600;
}

.btn-voltar:hover {
  text-decoration: underline;
}

.admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.details-card {
  background-color: var(--white);
  border: 1px solid var(--neutral-20, #e9eaec);
  border-radius: 12px;
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.details-section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--neutral-20, #e9eaec);
  padding-bottom: 12px;
}

/* ==========================================
   GRELHA DE DADOS PESSOAIS
========================================== */
.personal-data-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  row-gap: 24px;
  column-gap: 40px;
}

.data-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* ==========================================
   ENDEREÇOS
========================================== */
.address-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.address-card {
  border: 1px solid var(--neutral-20, #e9eaec);
  border-radius: 8px;
  padding: 16px;
  background-color: var(--white-gray, #f8f9fa);
}

.address-card__header {
  display: flex;
  gap: 8px;
}

.badge-type {
  background-color: var(--primary-100);
  color: var(--white);
  padding: 2px 8px;
  border-radius: 4px;
}

.badge-pref {
  background-color: #28a745;
  color: var(--white);
  padding: 2px 8px;
  border-radius: 4px;
}

/* ==========================================
   ESTILOS DA TABELA DE TRANSAÇÕES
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
  background-color: var(--hoover-campo);
}

.admin-table tbody tr:nth-child(even) {
  background-color: var(--white);
}

/* ==========================================
   PAGINAÇÃO (Importada da Listagem)
========================================== */
.table-pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  width: 100%;
  margin-top: 16px;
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
   UTILITÁRIOS
========================================== */
.border-top {
  border-top: 1px solid var(--neutral-20, #e9eaec);
}
.pt-4 {
  padding-top: 24px;
}
.mt-4 {
  margin-top: 24px;
}
.mt-3 {
  margin-top: 16px;
}
.mt-2 {
  margin-top: 8px;
}
.mt-1 {
  margin-top: 4px;
}
.mb-2 {
  margin-bottom: 8px;
}
.mb-3 {
  margin-bottom: 12px;
}
.py-3 {
  padding: 12px 0;
}
.py-5 {
  padding: 40px 0;
}
.italic {
  font-style: italic;
}
.text-center {
  text-align: center;
}

.success {
  color: #2f855a;
}
.danger {
  color: #e53e3e;
}
.warning {
  color: #d97706;
}
.primary-100 {
  color: var(--primary-100);
}

/* Responsividade Básica */
@media (max-width: 900px) {
  .personal-data-grid {
    grid-template-columns: 1fr;
  }
}
</style>
