<template>
  <div>
    <button
      class="chatbot-fab"
      @click="toggleChat"
      :class="{ 'chatbot-fab--hidden': isOpen }"
      aria-label="Abrir assistente virtual"
    >
      <div class="chatbot-fab__icon">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          <path d="M9 10h.01"></path>
          <path d="M15 10h.01"></path>
        </svg>
      </div>
    </button>

    <div class="chatbot-window" :class="{ 'chatbot-window--open': isOpen }">
      <header class="chatbot-header">
        <div class="chatbot-header__info">
          <div class="chatbot-avatar">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <rect x="3" y="11" width="18" height="10" rx="2"></rect>
              <circle cx="12" cy="5" r="2"></circle>
              <path d="M12 7v4"></path>
              <line x1="8" y1="16" x2="8" y2="16"></line>
              <line x1="16" y1="16" x2="16" y2="16"></line>
            </svg>
          </div>
          <h2 class="fw-bold size-16 white">ChatBot Assistente</h2>
        </div>
        <div class="chatbot-header__actions">
          <button class="action-btn" @click="limparChat" title="Limpar conversa">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M3 6h18"></path>
              <path
                d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
              ></path>
            </svg>
          </button>
          <button class="action-btn" @click="toggleChat" title="Fechar chat">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </header>

      <main class="chatbot-body" ref="chatBodyRef">
        <div v-if="isLoadingHistory" class="chatbot-loading">
          <span class="loading-dots"
            >Carregando histórico<span>.</span><span>.</span><span>.</span></span
          >
        </div>

        <div v-else class="chatbot-messages">
          <div v-if="mensagens.length === 0" class="chatbot-welcome text-center mt-3 mb-4">
            <div class="chatbot-avatar--large mx-auto mb-2">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="3" y="11" width="18" height="10" rx="2"></rect>
                <circle cx="12" cy="5" r="2"></circle>
                <path d="M12 7v4"></path>
              </svg>
            </div>
            <p class="size-14 neutral-80">
              Olá! Sou o seu assistente virtual. Como posso ajudar você e o seu pet hoje?
            </p>
          </div>

          <div
            v-for="(msg, index) in mensagens"
            :key="msg.id ?? msg.createdAt ?? index"
            class="message-wrapper"
            :class="msg.autor === 'USUARIO' ? 'message-wrapper--user' : 'message-wrapper--ia'"
          >
            <div class="message-avatar message-avatar--ia" v-if="msg.autor === 'IA'">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="10" rx="2"></rect>
                <circle cx="12" cy="5" r="2"></circle>
                <path d="M12 7v4"></path>
              </svg>
            </div>

            <div
              class="message-bubble"
              :class="msg.autor === 'USUARIO' ? 'message-bubble--user' : 'message-bubble--ia'"
            >
              <p
                class="size-14"
                style="white-space: pre-wrap; line-height: 1.5"
                :class="{
                  'texto-pensando': msg.mensagemTexto && msg.mensagemTexto.startsWith('⏳'),
                }"
              >
                {{ msg.mensagemTexto }}
              </p>

              <span
                class="message-time size-10"
                :class="msg.autor === 'USUARIO' ? 'text-user-time' : 'neutral-60'"
              >
                {{ msg.horaFormatada }}
              </span>

              <div
                v-if="msg.produtosSugeridosIds && msg.produtosSugeridosIds.length > 0"
                class="chat-product-list mt-3"
              >
                <div v-for="pId in msg.produtosSugeridosIds" :key="pId" class="chat-product-card">
                  <div
                    v-if="!produtosInfo[pId] || produtosInfo[pId].loading"
                    class="product-loading"
                  >
                    <span class="size-12 neutral-60">Buscando produto...</span>
                  </div>

                  <div v-else-if="produtosInfo[pId].data" class="product-card-inner">
                    <img
                      :src="obterImagemProduto(produtosInfo[pId].data)"
                      class="chat-product-img"
                    />

                    <div class="chat-product-details">
                      <p class="fw-semibold size-12 neutral-100 title-clamp">
                        {{ produtosInfo[pId].data.nome }}
                      </p>

                      <div
                        class="chat-product-controls mt-2"
                        v-if="
                          produtosInfo[pId].data.variacoes &&
                          produtosInfo[pId].data.variacoes.length > 0
                        "
                      >
                        <select
                          class="chat-select"
                          v-model="produtosInfo[pId].selectedVariacaoId"
                          @change="onVariacaoChange(pId)"
                        >
                          <option
                            v-for="v in produtosInfo[pId].data.variacoes"
                            :key="v.id"
                            :value="v.id"
                            :disabled="v.saldoAtual <= 0"
                          >
                            {{ formatarLabelVariacao(v.tamanho || v.volume) }}
                            {{ v.saldoAtual <= 0 ? '(Esg.)' : '' }}
                          </option>
                        </select>

                        <select
                          class="chat-select qty-select"
                          v-model="produtosInfo[pId].selectedQuantidade"
                        >
                          <option v-for="n in getOpcoesQuantidade(pId)" :key="n" :value="n">
                            {{ n }}
                          </option>
                        </select>
                      </div>

                      <p class="fw-bold size-14 primary-100 mt-2">{{ getPrecoInterativo(pId) }}</p>

                      <button
                        class="btn btn--sm btn--primary w-100 mt-2 btn-chat-add"
                        @click="adicionarAoCarrinho(pId)"
                        :disabled="loadingCartId === pId || !produtosInfo[pId].selectedVariacaoId"
                      >
                        {{ loadingCartId === pId ? 'Aguarde...' : '🛒 Adicionar' }}
                      </button>
                    </div>
                  </div>

                  <div v-else class="product-error">
                    <span class="size-12 danger">Produto indisponível</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="message-avatar message-avatar--user" v-if="msg.autor === 'USUARIO'">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </div>
          </div>

          <div v-if="isSending && ultimoAutor !== 'IA'" class="message-wrapper message-wrapper--ia">
            <div class="message-avatar message-avatar--ia">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="10" rx="2"></rect>
                <circle cx="12" cy="5" r="2"></circle>
                <path d="M12 7v4"></path>
              </svg>
            </div>
            <div class="message-bubble message-bubble--ia typing-indicator">
              <span></span><span></span><span></span>
            </div>
          </div>
        </div>
      </main>

      <div class="chatbot-options" v-if="opcoesIniciais.length > 0 && !isSending">
        <button
          v-for="(opcao, index) in opcoesIniciais"
          :key="index"
          class="option-pill"
          @click="enviarMensagem(opcao)"
        >
          {{ opcao }}
        </button>
      </div>

      <footer class="chatbot-footer">
        <form @submit.prevent="enviarMensagem(inputMessage)" class="chatbot-input-group">
          <input
            type="text"
            v-model="inputMessage"
            placeholder="Digite sua mensagem..."
            class="chatbot-input"
            :disabled="isSending"
          />
          <button
            type="submit"
            class="chatbot-send-btn"
            :disabled="!inputMessage.trim() || isSending"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </form>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted } from 'vue'
import { DominioController } from '@/controllers/shared/dominio.controller.ts'
import { ChatController } from '@/controllers/cliente/chat.controller.ts'
import { CarrinhoController } from '@/controllers/cliente/carrinho.controller.ts'
import { VitrineController } from '@/controllers/cliente/vitrine.controller.ts'
import { useCartStore } from '@/stores/cartStore.ts'
import { useAuthStore } from '@/stores/auth'
import { ChatMensagemModel } from '@/models/cliente/chat.model.ts'
import { assetsHelper } from '@/utils/assets.ts'

const cartStore = useCartStore()
const authStore = useAuthStore()

const isOpen = ref(false)
const isLoadingHistory = ref(false)
const isSending = ref(false)
const chatBodyRef = ref<HTMLElement | null>(null)
const loadingCartId = ref<number | null>(null)

const mensagens = ref<ChatMensagemModel[]>([])
const opcoesIniciais = ref<string[]>([])
const inputMessage = ref('')
const produtosInfo = ref<Record<number, any>>({})

const dominiosGerais = ref<any[]>([])

onMounted(async () => {
  try {
    const res = await DominioController.getAll()
    if (res.success && res.data) {
      dominiosGerais.value = [...(res.data.volumes || []), ...(res.data.tamanhos || [])]
    }
  } catch (error) {
    console.error('Erro ao carregar domínios:', error)
  }
})

const formatarLabelVariacao = (valor: string) => {
  if (!valor) return ''
  const encontrado = dominiosGerais.value.find((d) => d.value === valor)
  return encontrado ? encontrado.label : valor
}

const ultimoAutor = computed(() => {
  if (mensagens.value.length === 0) return null
  return mensagens.value[mensagens.value.length - 1]?.autor || null
})

const toggleChat = async () => {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    await carregarHistorico()
  }
}

const carregarHistorico = async () => {
  isLoadingHistory.value = true
  try {
    const result = await ChatController.listar()
    if (result.success) {
      mensagens.value = result.data || []
      opcoesIniciais.value = result.opcoesIniciais || []
      await buscarInformacoesDosProdutosSugeridos(mensagens.value)
    }
  } catch (error) {
    console.error('Erro ao carregar histórico:', error)
  } finally {
    isLoadingHistory.value = false
    scrollToBottom()
  }
}

const enviarMensagem = async (textoRaw: string) => {
  const texto = textoRaw.trim()
  if (!texto || isSending.value) return

  const novaMsgUsuario = {
    id: Date.now(),
    autor: 'USUARIO',
    mensagemTexto: texto,
    produtosSugeridosIds: [],
    createdAt: new Date().toISOString(),
    horaFormatada: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
  } as unknown as ChatMensagemModel

  mensagens.value.push(novaMsgUsuario)
  inputMessage.value = ''
  opcoesIniciais.value = []

  scrollToBottom()
  isSending.value = true
  
  const novaMsgIA = ref({
    id: Date.now() + 1,
    autor: 'IA',
    mensagemOriginal: '',
    mensagemTexto: '⏳ Preparando resposta...',
    produtosSugeridosIds: [] as number[],
    createdAt: new Date().toISOString(),
    horaFormatada: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
  })

  mensagens.value.push(novaMsgIA.value as unknown as ChatMensagemModel)

  const frasesDeEspera: string[] = [
    '⏳ Pensando na melhor resposta...',
    '⏳ Entendendo o que você precisa...',
    '⏳ Processando as informações...',
    '⏳ Organizando as ideias...',
  ]
  let indiceFrase = 0

  const loopPensamento = setInterval(() => {
    if (novaMsgIA.value.mensagemOriginal === '') {
      indiceFrase = (indiceFrase + 1) % frasesDeEspera.length
      novaMsgIA.value.mensagemTexto = frasesDeEspera[indiceFrase] || '⏳ Pensando...'
    }
  }, 2500)

  try {
    const token = authStore.token || localStorage.getItem('token') || ''

    await ChatController.enviar(texto, token, {
      onToken: (chunk: string) => {
        clearInterval(loopPensamento)

        if (novaMsgIA.value.mensagemOriginal === '') {
          novaMsgIA.value.mensagemTexto = ''
        }

        novaMsgIA.value.mensagemOriginal += chunk
        novaMsgIA.value.mensagemTexto = novaMsgIA.value.mensagemOriginal
        scrollToBottom()
      },
      onVisualData: async (produtosAPI: any[]) => {
        if (produtosAPI && produtosAPI.length > 0) {

          const idsExtraidos = produtosAPI.map((p) => p.id)
          novaMsgIA.value.produtosSugeridosIds = idsExtraidos

          await buscarInformacoesDosProdutosSugeridos([
            novaMsgIA.value as unknown as ChatMensagemModel,
          ])
        }
      },
    })
  } catch (error) {
    console.error('Erro ao enviar mensagem:', error)
    novaMsgIA.value.mensagemTexto = 'Desculpe, ocorreu um erro ao processar sua mensagem.'
  } finally {
    clearInterval(loopPensamento)
    isSending.value = false
    scrollToBottom()
  }
}

const limparChat = async () => {
  if (!confirm('Tem certeza que deseja apagar todo o histórico da conversa?')) return

  try {
    const result = await ChatController.limpar()
    if (result.success) {
      mensagens.value = []
      await carregarHistorico()
    }
  } catch (error) {
    console.error('Erro ao limpar chat:', error)
  }
}

const buscarInformacoesDosProdutosSugeridos = async (msgs: ChatMensagemModel[]) => {
  const idsParaBuscar = new Set<number>()

  msgs.forEach((msg) => {
    if (msg.produtosSugeridosIds) {
      msg.produtosSugeridosIds.forEach((id) => {
        if (!produtosInfo.value[id]) {
          idsParaBuscar.add(id)
        }
      })
    }
  })

  await Promise.all(
    Array.from(idsParaBuscar).map(async (id) => {
      produtosInfo.value[id] = { loading: true }
      try {
        const res = await VitrineController.detalhes(id)
        if (res.success && res.data) {
          const data = res.data

          let varIdSelecionada = null
          if (data.variacoes && data.variacoes.length > 0) {
            const disponiveis = data.variacoes.filter((v: any) => v.saldoAtual > 0)
            if (disponiveis.length > 0) {
              disponiveis.sort((a: any, b: any) => a.precoVendaAtual - b.precoVendaAtual)
              varIdSelecionada = disponiveis[0].id
            } else {
              varIdSelecionada = data.variacoes[0].id
            }
          }

          produtosInfo.value[id] = {
            loading: false,
            data: data,
            selectedVariacaoId: varIdSelecionada,
            selectedQuantidade: 1,
          }
        } else {
          produtosInfo.value[id] = { loading: false, error: true }
        }
      } catch (e) {
        produtosInfo.value[id] = { loading: false, error: true }
      }
    }),
  )

  scrollToBottom()
}

const obterImagemProduto = (produtoData: any) => {
  return (
    produtoData.imagemUrlCompleta ||
    assetsHelper.getProdutoImage(produtoData.urlImagem) ||
    '/src/assets/img/products/product-placeholder.png'
  )
}

const onVariacaoChange = (pId: number) => {
  if (produtosInfo.value[pId]) {
    produtosInfo.value[pId].selectedQuantidade = 1
  }
}

const getOpcoesQuantidade = (pId: number) => {
  const info = produtosInfo.value[pId]
  if (!info || !info.data || !info.data.variacoes) return [1]

  const varId = info.selectedVariacaoId
  const variacao = info.data.variacoes.find((v: any) => v.id === varId)

  if (!variacao || variacao.saldoAtual <= 0) return [1]

  const max = Math.min(variacao.saldoAtual, 10)
  return Array.from({ length: max }, (_, i) => i + 1)
}

const getPrecoInterativo = (pId: number) => {
  const info = produtosInfo.value[pId]
  if (!info || !info.data) return 'R$ 0,00'

  const varId = info.selectedVariacaoId
  const variacao = info.data.variacoes?.find((v: any) => v.id === varId) || info.data.variacoes?.[0]

  const unitario = variacao?.precoVendaAtual || info.data.precoVendaAtual || 0
  const total = unitario * (info.selectedQuantidade || 1)

  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(total)
}

const adicionarAoCarrinho = async (pId: number) => {
  const info = produtosInfo.value[pId]

  if (!info || !info.selectedVariacaoId) {
    alert('Por favor, selecione uma opção válida.')
    return
  }

  loadingCartId.value = pId

  try {
    const payload = {
      variacaoId: info.selectedVariacaoId,
      quantidade: info.selectedQuantidade || 1,
    }
    const response = await CarrinhoController.addItem(payload)

    if (response.success) {
      let qtdTotal = 0
      if (response.data && response.data.itens) {
        qtdTotal = response.data.itens.reduce((acc: any, item: any) => acc + item.quantidade, 0)
      } else {
        const cartResponse = await CarrinhoController.get()
        if (cartResponse.success && cartResponse.data && cartResponse.data.itens) {
          qtdTotal = cartResponse.data.itens.reduce(
            (acc: any, item: any) => acc + item.quantidade,
            0,
          )
        }
      }

      cartStore.setTotalItens(qtdTotal)
      alert('Produto adicionado ao carrinho com sucesso!')
    } else {
      alert(response.message || 'Erro ao adicionar a sugestão ao carrinho.')
    }
  } catch (error) {
    console.error('Erro ao adicionar produto sugerido:', error)
    alert('Erro ao se comunicar com o servidor.')
  } finally {
    loadingCartId.value = null
  }
}

const scrollToBottom = () => {
  nextTick(() => {
    if (chatBodyRef.value) {
      chatBodyRef.value.scrollTop = chatBodyRef.value.scrollHeight
    }
  })
}
</script>

<style scoped>
/* BOTÃO FLUTUANTE (Canto Inferior Direito) */
.chatbot-fab {
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background-color: #0f3a61;
  color: white;
  border: none;
  box-shadow: 0 6px 20px rgba(15, 58, 97, 0.4);
  cursor: pointer;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275),
    opacity 0.3s;
}

.chatbot-fab:hover {
  transform: scale(1.1);
}
.chatbot-fab--hidden {
  transform: scale(0);
  opacity: 0;
  pointer-events: none;
}
.chatbot-fab__icon svg {
  width: 34px;
  height: 34px;
}

/* JANELA DO CHAT (AUMENTADA) */
.chatbot-window {
  position: fixed;
  bottom: 110px;
  right: 24px;
  width: 420px; /* AUMENTADO AQUI */
  height: 700px; /* AUMENTADO AQUI */
  max-height: calc(100vh - 140px);
  background-color: #e8f1f8;
  border-radius: 16px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  z-index: 10000;

  transform: translateY(20px);
  opacity: 0;
  pointer-events: none;
  transition:
    transform 0.3s ease,
    opacity 0.3s ease;
}

.chatbot-window--open {
  transform: translateY(0);
  opacity: 1;
  pointer-events: auto;
}

/* CABEÇALHO DO CHAT */
.chatbot-header {
  background-color: #0f3a61;
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: white;
}
.chatbot-header__info {
  display: flex;
  align-items: center;
  gap: 12px;
}
.chatbot-avatar {
  width: 36px;
  height: 36px;
  background-color: #e6f0fa;
  color: #0f3a61;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.chatbot-avatar svg {
  width: 20px;
  height: 20px;
}
.chatbot-avatar--large {
  width: 56px;
  height: 56px;
  background-color: #0f3a61;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.chatbot-avatar--large svg {
  width: 32px;
  height: 32px;
}
.chatbot-header__actions {
  display: flex;
  gap: 8px;
}
.action-btn {
  background: transparent;
  border: none;
  color: white;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}
.action-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
}
.action-btn svg {
  width: 20px;
  height: 20px;
}

/* CORPO / MENSAGENS E CORES */
.chatbot-body {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  scroll-behavior: smooth;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}
.chatbot-body::-webkit-scrollbar {
  width: 6px;
}
.chatbot-body::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 10px;
}
.chatbot-messages {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.message-wrapper {
  display: flex;
  gap: 12px;
  align-items: flex-end;
  width: 100%;
}
.message-wrapper--user {
  justify-content: flex-end;
}
.message-wrapper--ia {
  justify-content: flex-start;
}
.message-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.message-avatar--ia {
  background-color: #0f3a61;
  color: white;
}
.message-avatar--user {
  background-color: #0f3a61;
  border: 1px solid #0f3a61;
  color: white;
}
.message-avatar svg {
  width: 16px;
  height: 16px;
}
.message-bubble {
  max-width: 85%;
  padding: 12px 16px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  position: relative;
}
.message-bubble--ia {
  background-color: white;
  border: 1px solid #cbd5e1;
  color: var(--neutral-100);
  border-bottom-left-radius: 2px;
}
.message-bubble--user {
  background-color: #0f3a61;
  color: white;
  border: 1px solid #0f3a61;
  border-bottom-right-radius: 2px;
}
.message-time {
  display: block;
  text-align: right;
  margin-top: 4px;
}
.text-user-time {
  color: rgba(255, 255, 255, 0.7);
}

/* CARDS DE PRODUTOS REAIS + DROPDOWNS */
.chat-product-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.chat-product-card {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
}
.product-loading,
.product-error {
  padding: 16px;
  text-align: center;
}
.product-card-inner {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  padding: 12px;
  gap: 12px;
}
.chat-product-img {
  width: 72px;
  height: 72px;
  object-fit: cover;
  border-radius: 8px;
  background-color: white;
  border: 1px solid #e2e8f0;
}
.chat-product-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}
.title-clamp {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  margin: 0;
  line-height: 1.2;
}
.chat-product-controls {
  display: flex;
  gap: 6px;
  width: 100%;
}
.chat-select {
  padding: 4px 6px;
  border: 1px solid var(--neutral-40);
  border-radius: 6px;
  font-size: 11px;
  color: var(--neutral-100);
  background-color: var(--white);
  outline: none;
  cursor: pointer;
}
.chat-select:first-child {
  flex: 1;
  min-width: 0;
}
.qty-select {
  flex: 0 0 45px;
  text-align: center;
}
.btn-chat-add {
  height: 28px;
  font-size: 12px;
  padding: 0 8px;
  cursor: pointer;
}

/* Animação Digitando */
.typing-indicator span {
  display: inline-block;
  width: 6px;
  height: 6px;
  background-color: #94a3b8;
  border-radius: 50%;
  margin: 0 2px;
  animation: bounce 1.4s infinite ease-in-out both;
}
.typing-indicator span:nth-child(1) {
  animation-delay: -0.32s;
}
.typing-indicator span:nth-child(2) {
  animation-delay: -0.16s;
}
@keyframes bounce {
  0%,
  80%,
  100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

/* OPÇÕES INICIAIS (PÍLULAS) */
.chatbot-options {
  padding: 0 20px 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  background-color: #e8f1f8;
}
.option-pill {
  background-color: white;
  border: 1px solid var(--primary-100);
  color: var(--primary-100);
  padding: 8px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.option-pill:hover {
  background-color: var(--primary-100);
  color: white;
}

/* RODAPÉ / INPUT */
.chatbot-footer {
  background-color: #0f3a61;
  padding: 16px;
}
.chatbot-input-group {
  display: flex;
  align-items: center;
  gap: 12px;
  background-color: white;
  border-radius: 24px;
  padding: 6px 6px 6px 16px;
}
.chatbot-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #0f172a;
  outline: none;
}
.chatbot-input::placeholder {
  color: #94a3b8;
}
.chatbot-send-btn {
  background-color: transparent;
  border: none;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #0f3a61;
  cursor: pointer;
  border-radius: 50%;
  transition: background-color 0.2s;
}
.chatbot-send-btn:hover:not(:disabled) {
  background-color: #f1f5f9;
}
.chatbot-send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.chatbot-send-btn svg {
  width: 20px;
  height: 20px;
}

.texto-pensando {
  color: #64748b !important; /* Cor cinza mais clara */
  font-style: italic; /* Texto em itálico */
  animation: pulse-text 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse-text {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

/* Utilitários */
.white {
  color: white;
}
.mx-auto {
  margin-left: auto;
  margin-right: auto;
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
.mb-1 {
  margin-bottom: 4px;
}
.mb-2 {
  margin-bottom: 8px;
}
.mb-4 {
  margin-bottom: 24px;
}
.w-100 {
  width: 100%;
}

@media (max-width: 480px) {
  .chatbot-window {
    width: 100%;
    height: 100%;
    bottom: 0;
    right: 0;
    max-height: 100vh;
    border-radius: 0;
  }
}
</style>
