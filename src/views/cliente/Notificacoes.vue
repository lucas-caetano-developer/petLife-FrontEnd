<template>
  <div class="notifications-page" v-if="!isLoadingGlobal">
    <header class="page-header">
      <div class="header-info">
        <h1 class="fw-semibold size-24 primary-100">Notificações</h1>
        <p class="fw-regular size-14 neutral-80">Confira todas as suas notificações aqui.</p>
      </div>

      <div class="header-actions-wrapper">
        <button
          class="btn btn--primary btn-marcar-lidas"
          @click="marcarTodasComoLidas"
          :disabled="isProcessing || notificacoes.length === 0 || notificacaoStore.naoLidas === 0"
        >
          {{ isProcessing ? 'Marcando...' : 'Marcar todas como lidas' }}
        </button>
      </div>
    </header>

    <div class="notifications-content mt-4">
      <div v-if="notificacoes.length === 0" class="empty-state">
        <div class="empty-icon-box">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="neutral-60"
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
        </div>
        <h2 class="fw-semibold size-16 neutral-100 mt-3">Você não tem notificações</h2>
        <p class="fw-regular size-14 neutral-80 mt-1">
          Quando houver atualizações nos seus pedidos ou trocas, elas aparecerão aqui.
        </p>
      </div>

      <div v-else class="notifications-list">
        <article
          v-for="(notificacao, index) in notificacoesPaginadas"
          :key="notificacao.id ?? index"
          class="notificacao-card"
          :class="{ 'notificacao--unread': !notificacao.lida }"
          @click="marcarComoLida(notificacao)"
        >
          <div class="notificacao-icon-wrapper" :class="`wrapper--${getEstilo(notificacao).cor}`">
            <svg
              class="notificacao-icon"
              :class="`icon--${getEstilo(notificacao).cor}`"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              v-html="getEstilo(notificacao).svgPath"
            ></svg>
          </div>

          <div class="notificacao-details">
            <h3 class="fw-semibold size-16 neutral-100">{{ notificacao.titulo }}</h3>
            <p
              class="fw-regular size-14 neutral-80 mt-1"
              v-html="formatarMensagem(notificacao.mensagem)"
            ></p>
            <span class="fw-regular size-12 neutral-60 date-text mt-1">
              {{ formatarDataHora(notificacao.createdAt) }}
            </span>
          </div>
        </article>
      </div>
    </div>

    <footer class="table-pagination-wrapper mt-4" v-if="notificacoes.length > 0">
      <div class="pagination-container">
        <span class="fw-regular size-14 neutral-100">
          Mostrando {{ pad(notificacoesPaginadas.length) }} de {{ pad(notificacoes.length) }}
        </span>
        <div class="pagination-controls">
          <button
            type="button"
            class="page-arrow"
            :disabled="estadoPaginacao.page <= 1"
            @click="mudarPagina(estadoPaginacao.page - 1)"
          >
            &#9664;
          </button>
          <button
            type="button"
            v-for="i in totalPaginas"
            :key="i"
            :class="['page-num', i === estadoPaginacao.page ? 'page-num--active' : '']"
            @click="mudarPagina(i)"
          >
            {{ i }}
          </button>
          <button
            type="button"
            class="page-arrow"
            :disabled="estadoPaginacao.page >= totalPaginas"
            @click="mudarPagina(estadoPaginacao.page + 1)"
          >
            &#9654;
          </button>
        </div>
      </div>
    </footer>
  </div>

  <div v-else style="display: flex; align-items: center; justify-content: center; height: 60vh">
    <p class="size-16 neutral-80">Carregando notificações...</p>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { NotificacaoController } from '@/controllers/cliente/notificacao.controller.ts'
import type { NotificacaoClienteModel } from '@/models/cliente/notificacao.model.ts'
import { useNotificacaoStore } from '@/stores/notificacaoStore.ts'

const notificacaoStore = useNotificacaoStore()

const isLoadingGlobal = ref(true)
const isProcessing = ref(false)
const notificacoes = ref<NotificacaoClienteModel[]>([])

const estadoPaginacao = reactive({
  page: 1,
  size: 10,
})

const notificacoesPaginadas = computed(() => {
  const inicio = (estadoPaginacao.page - 1) * estadoPaginacao.size
  const fim = inicio + estadoPaginacao.size
  return notificacoes.value.slice(inicio, fim)
})

const totalPaginas = computed(() => {
  return Math.ceil(notificacoes.value.length / estadoPaginacao.size) || 1
})

const mudarPagina = (novaPagina: number) => {
  if (novaPagina >= 1 && novaPagina <= totalPaginas.value) {
    estadoPaginacao.page = novaPagina
  }
}

const pad = (num: number) => String(num).padStart(2, '0')

onMounted(async () => {
  await carregarNotificacoes()
})

const carregarNotificacoes = async () => {
  isLoadingGlobal.value = true
  try {
    const result = await NotificacaoController.list()
    if (result.success && result.data) {
      notificacoes.value = result.data.sort((a: any, b: any) => {
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      })

      const qtdNaoLidas = notificacoes.value.filter((n) => !n.lida).length
      notificacaoStore.setNaoLidas(qtdNaoLidas)
    }
  } catch (error) {
    console.error('Erro ao carregar notificações:', error)
  } finally {
    isLoadingGlobal.value = false
  }
}

const marcarComoLida = async (notificacao: NotificacaoClienteModel) => {
  if (notificacao.lida) return

  notificacao.lida = true
  notificacaoStore.decrementarNaoLidas()

  try {
    if (notificacao.id) {
      await NotificacaoController.marcarComoLida(notificacao.id)
    }
  } catch (error) {
    console.error('Erro ao marcar notificação como lida:', error)
    notificacao.lida = false
    notificacaoStore.incrementarNaoLidas()
  }
}

const marcarTodasComoLidas = async () => {
  isProcessing.value = true
  try {
    const result = await NotificacaoController.marcarTodasComoLidas()
    if (result.success) {
      notificacoes.value.forEach((n) => (n.lida = true))
      notificacaoStore.zerarNaoLidas()
    }
  } catch (error) {
    console.error('Erro ao marcar todas como lidas:', error)
  } finally {
    isProcessing.value = false
  }
}

const getEstilo = (notificacao: NotificacaoClienteModel) => {
  const texto = `${notificacao.titulo} ${notificacao.mensagem}`.toUpperCase()

  if (texto.includes('RECUSAD') || texto.includes('CANCELAD') || texto.includes('REJEITAD')) {
    return {
      cor: 'danger',
      svgPath:
        '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>',
    }
  }

  if (
    texto.includes('ACEIT') ||
    texto.includes('ENTREGUE') ||
    texto.includes('TROCADO') ||
    texto.includes('APROVAD') ||
    texto.includes('CONFIRMAD') ||
    texto.includes('SUCESSO')
  ) {
    return {
      cor: 'success',
      svgPath: '<polyline points="20 6 9 17 4 12"></polyline>',
    }
  }

  if (
    texto.includes('CAMINHO') ||
    texto.includes('TRÂNSITO') ||
    texto.includes('TRANSITO') ||
    texto.includes('ENVIAD')
  ) {
    return {
      cor: 'primary',
      svgPath:
        '<rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle>',
    }
  }

  if (texto.includes('PREPAR') || texto.includes('PROCESSAMENTO') || texto.includes('GERAD')) {
    return {
      cor: 'primary',
      svgPath:
        '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path>',
    }
  }

  if (texto.includes('RECEBID') || texto.includes('TROCA') || texto.includes('AUTORIZAD')) {
    return {
      cor: 'primary',
      svgPath:
        '<line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>',
    }
  }

  if (notificacao.codigo === 'PROMOCAO' || texto.includes('CUPOM') || texto.includes('DESCONTO')) {
    return {
      cor: 'warning',
      svgPath:
        '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line>',
    }
  }

  return {
    cor: 'primary',
    svgPath:
      '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path>',
  }
}

const formatarMensagem = (msg: string) => {
  if (!msg) return ''
  let html = msg

  html = html.replace(
    /\b(aceita|aceito|entregue|aprovada|aprovado|trocado|confirmada|confirmado|sucesso)\b/gi,
    '<span style="color: #2f855a; font-weight: 600;">$&</span>',
  )
  html = html.replace(
    /\b(recusada|recusado|cancelada|cancelado|rejeitada|rejeitado)\b/gi,
    '<span style="color: #e53e3e; font-weight: 600;">$&</span>',
  )

  html = html.replace(
    /\b(recebida|recebido|a caminho|preparado|preparada|preparando|em preparo|autorizada|gerado|gerada)\b/gi,
    '<span style="color: #0260B1; font-weight: 600;">$&</span>',
  )

  return html
}

const formatarDataHora = (dataStr: string | null) => {
  if (!dataStr) return ''
  const date = new Date(dataStr)
  if (isNaN(date.getTime())) return ''

  const d = date.toLocaleDateString('pt-BR')
  const h = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  return `${d} ${h}`
}
</script>

<style scoped>
.notifications-page {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 40px 60px;
  background-color: var(--white);
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

.page-header {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid transparent;
}

.header-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.header-actions-wrapper {
  flex: 0 0 auto;
  width: max-content;
}

.btn-marcar-lidas {
  height: 40px;
  padding: 0 16px;
  border-radius: 8px;
  font-size: 14px;
  white-space: nowrap;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  text-align: center;
}

.empty-icon-box {
  width: 80px;
  height: 80px;
  background-color: var(--white-gray);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notifications-list {
  display: flex;
  flex-direction: column;
}

.notificacao-card {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 24px;
  gap: 24px;
  border-bottom: 1px solid var(--neutral-20);
  background-color: var(--white);
  cursor: pointer;
  transition: background-color 0.2s;
}

.notificacao--unread {
  background-color: #f0f7ff;
}
.notificacao--unread:hover {
  background-color: #e6f0fa;
}

.notificacao-card:last-child {
  border-bottom: none;
}

.notificacao-icon-wrapper {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: 2px solid transparent;
}

.notificacao-icon {
  width: 24px;
  height: 24px;
}

.wrapper--success {
  background-color: #f0fdf4;
  border-color: #38a169;
}
.icon--success {
  color: #38a169;
}

.wrapper--danger {
  background-color: #fef2f2;
  border-color: #e53e3e;
}
.icon--danger {
  color: #e53e3e;
}

.wrapper--primary {
  background-color: #eff6ff;
  border-color: var(--primary-100);
}
.icon--primary {
  color: var(--primary-100);
}

.wrapper--warning {
  background-color: #fffbeb;
  border-color: #d97706;
}
.icon--warning {
  color: #d97706;
}

.notificacao-details {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.notificacao-details h3 {
  margin: 0;
  line-height: 1.2;
}

.notificacao-details p {
  margin: 0;
  line-height: 1.5;
}

.date-text {
  display: block;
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

@media (max-width: 768px) {
  .notifications-page {
    padding: 24px 16px;
  }
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  .header-actions-wrapper {
    width: 100%;
  }
  .btn-marcar-lidas {
    width: 100%;
  }
  .notificacao-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
}
</style>
