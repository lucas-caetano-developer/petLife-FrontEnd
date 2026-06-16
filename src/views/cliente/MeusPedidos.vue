<template>
  <div class="orders-page" v-if="!isLoadingGlobal">
    <header class="page-header">
      <h1 class="fw-semibold size-24 primary-100">Meus pedidos</h1>
      <p class="fw-regular size-14 neutral-80">Confira o status dos seus pedidos.</p>
    </header>

    <nav class="tabs-container">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        class="tab-btn"
        :class="{ active: currentTab === tab.id }"
        @click="currentTab = tab.id"
      >
        {{ tab.label }}
      </button>
    </nav>

    <div class="tab-content">
      <div v-if="pedidosFiltrados.length === 0" class="empty-state">
        <img src="../../assets/icons/empty-cart.svg" alt="Sem pedidos" class="empty-img" />
        <h2 class="fw-semibold size-16 neutral-100 mt-3">Sem pedidos</h2>
        <p class="fw-regular size-14 neutral-80">
          Nenhum pedido encontrado nesta categoria. Vá para a loja e realize o seu pedido.
        </p>
      </div>

      <div v-else class="orders-list">
        <article v-for="pedido in pedidosFiltrados" :key="pedido.id" class="order-card">
          <div class="card-left-items">
            <div
              v-for="(item, index) in pedido.itens.slice(0, 2)"
              :key="index"
              class="order-item-row"
            >
              <img :src="obterImagemItem(item)" :alt="obterNomeProduto(item)" class="item-thumb" />

              <div class="item-details">
                <p class="fw-medium size-14 neutral-100">{{ obterNomeProduto(item) }}</p>
                <p class="fw-regular size-12 neutral-60">Quantidade: {{ item.quantidade }}</p>
              </div>

              <div class="item-price">
                <span class="fw-regular size-14 neutral-100">{{
                  formatarPreco(item.precoUnitario || item.valorUnitario)
                }}</span>
              </div>
            </div>

            <div v-if="pedido.itens.length > 2" class="more-items-link">
              <span class="fw-medium size-12 primary-100"
                >+ {{ pedido.itens.length - 2 }} produtos</span
              >
            </div>
          </div>

          <div class="vertical-divider"></div>

          <div class="card-right-info">
            <div class="info-header">
              <span class="fw-regular size-12 neutral-80"
                >Data: {{ formatarData(pedido.dataPedido || pedido.createdAt) }}</span
              >
              <span class="fw-regular size-12 neutral-80"
                >ID: {{ pedido.id || pedido.codigo }}</span
              >
              <span class="fw-bold size-12" :class="getStatusColorClass(pedido.status)">
                {{ formatarStatus(pedido.status) }}
              </span>
            </div>

            <div class="info-total">
              <span class="fw-semibold size-14 neutral-100"
                >Total: {{ formatarPreco(pedido.valorTotal || pedido.total) }}</span
              >
            </div>

            <div class="info-actions">
              <button
                v-if="podeSolicitarTroca(pedido.status)"
                type="button"
                class="btn btn--sm btn--outline-primary"
                @click="solicitarTroca(pedido.id)"
              >
                Solicitar troca
              </button>

              <button
                type="button"
                class="btn btn--sm btn--primary"
                @click="verDetalhes(pedido.id)"
              >
                Detalhes do pedido
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  </div>

  <div v-else style="display: flex; align-items: center; justify-content: center; height: 60vh">
    <p class="size-16 neutral-80">A carregar os seus pedidos...</p>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { PedidoClienteController } from '../../controllers/cliente/pedido-cliente.controller.ts'
import { assetsHelper } from '../../utils/assets.ts'

const router = useRouter()
const isLoadingGlobal = ref(true)
const pedidos = ref([])

const currentTab = ref('AGUARDANDO_PAGAMENTO')

const tabs = [
  {
    id: 'AGUARDANDO_PAGAMENTO',
    label: 'Aguardando pagamento',
    statuses: ['REPROVADO'],
  },
  {
    id: 'PREPARANDO_PEDIDO',
    label: 'Preparando pedido',
    statuses: ['APROVADO', 'EM_PROCESSAMENTO'],
  },
  {
    id: 'A_CAMINHO',
    label: 'A Caminho',
    statuses: ['EM_TRANSITO'],
  },
  {
    id: 'FINALIZADO',
    label: 'Finalizado',
    statuses: ['ENTREGUE'],
  },
  {
    id: 'TROCAS',
    label: 'Trocas',
    statuses: ['EM_TROCA', 'TROCA_RECUSADA', 'TROCA_AUTORIZADA', 'TROCADO'],
  },
  {
    id: 'CANCELADO',
    label: 'Cancelado',
    statuses: ['CANCELADO'],
  },
]

onMounted(async () => {
  isLoadingGlobal.value = true
  try {
    const response = await PedidoClienteController.listMy()
    if (response.success && response.data) {
      pedidos.value = response.data
    }
  } catch (error) {
    console.error('Erro ao carregar pedidos:', error)
  } finally {
    isLoadingGlobal.value = false
  }
})

const pedidosFiltrados = computed(() => {
  const abaAtiva = tabs.find((t) => t.id === currentTab.value)
  if (!abaAtiva) return []

  return pedidos.value.filter((pedido) => {
    const statusApi = pedido.status?.toUpperCase() || ''
    return abaAtiva.statuses.includes(statusApi)
  })
})

const formatarPreco = (valor) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor || 0)
}

const formatarData = (dataStr) => {
  if (!dataStr) return '...'
  const data = new Date(dataStr)
  return isNaN(data.getTime()) ? '...' : data.toLocaleDateString('pt-BR')
}

const formatarStatus = (status) => {
  if (!status) return ''
  return status.replaceAll('_', ' ').toUpperCase()
}

const getStatusColorClass = (status) => {
  const statusUpper = status?.toUpperCase() || ''

  if (['ENTREGUE', 'APROVADO', 'TROCADO'].includes(statusUpper)) return 'success'
  if (['CANCELADO', 'REPROVADO', 'TROCA_RECUSADA'].includes(statusUpper)) return 'danger'
  if (['EM_TROCA', 'TROCA_AUTORIZADA'].includes(statusUpper)) return 'warning'

  return 'primary-100'
}

const podeSolicitarTroca = (status) => {
  const statusUpper = status?.toUpperCase() || ''
  return ['ENTREGUE'].includes(statusUpper)
}

const obterNomeProduto = (item) => {
  const produto = item.produtoVariacao?.produto || item.variacao?.produto || item.produto || {}
  return produto.nome || item.nome || 'Produto Indisponível'
}

const obterImagemItem = (item) => {
  const produto = item.produtoVariacao?.produto || item.variacao?.produto || item.produto || {}
  if (produto.urlImagem && assetsHelper) {
    return assetsHelper.getProdutoImage(produto.urlImagem)
  }
  return '../../assets/img/products/product-placeholder.png'
}

const verDetalhes = (pedidoId) => {
  router.push({ path: '/cliente/sucesso', query: { id: pedidoId } })
}

const solicitarTroca = (pedidoId) => {
  alert(`Iniciando solicitação de troca para o pedido #${pedidoId}`)
  router.push({ path: '/cliente/trocas/nova', query: { pedido: pedidoId } })
}
</script>

<style scoped>
.orders-page {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 40px 60px;
  gap: 32px;
  background-color: var(--white);
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

.page-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* ==========================================
   TABS (Baseado no Figma)
========================================== */
.tabs-container {
  display: flex;
  flex-direction: row;
  border-bottom: 1px solid var(--neutral-20);
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: none;
}
.tabs-container::-webkit-scrollbar {
  display: none;
}

.tab-btn {
  flex: 1;
  min-width: max-content;
  background: none;
  border: none;
  border-top: 3px solid transparent;
  padding: 16px;
  font-size: 14px;
  font-weight: 500;
  color: var(--neutral-80);
  cursor: pointer;
  transition: all 0.2s ease;
  border-radius: 8px 8px 0 0;
}

.tab-btn:hover {
  background-color: var(--white-gray);
  color: var(--primary-100);
}

.tab-btn.active {
  background-color: #e2e8f0;
  border-top: 3px solid var(--primary-100);
  color: var(--primary-100);
  font-weight: 600;
}

.tab-content {
  display: flex;
  flex-direction: column;
  min-height: 400px;
}

/* ==========================================
   ESTADO VAZIO
========================================== */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  text-align: center;
}

.empty-img {
  width: 200px;
  height: auto;
  margin-bottom: 16px;
  opacity: 0.8;
}

/* ==========================================
   LISTA DE PEDIDOS E CARDS
========================================== */
.orders-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.order-card {
  display: flex;
  flex-direction: row;
  border: 1px solid var(--neutral-20);
  border-radius: 16px;
  padding: 24px;
  gap: 32px;
  background-color: var(--white);
}

/* ESQUERDA (Itens) */
.card-left-items {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-item-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16px;
}

.item-thumb {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  object-fit: contain;
  background-color: var(--white-gray);
  flex-shrink: 0;
}

.item-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.item-price {
  white-space: nowrap;
}

.more-items-link {
  padding-left: 8px;
}

/* DIVISÓRIA */
.vertical-divider {
  width: 1px;
  background-color: var(--neutral-20);
  align-self: stretch;
}

/* DIREITA (Infos e Ações) */
.card-right-info {
  width: 320px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.info-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.info-total {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 16px;
}

.info-actions {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  gap: 12px;
}

/* Utilitários de Cor */
.success {
  color: var(--success);
}
.danger {
  color: var(--danger);
}
.warning {
  color: var(--warning);
}
.primary-100 {
  color: var(--primary-100);
}

/* Responsividade Básica */
@media (max-width: 900px) {
  .order-card {
    flex-direction: column;
    gap: 24px;
  }
  .vertical-divider {
    height: 1px;
    width: 100%;
  }
  .card-right-info {
    width: 100%;
  }
  .info-header {
    flex-wrap: wrap;
  }
}
</style>
