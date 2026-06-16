<template>
  <div class="cart-page">
    <div class="cart-content-wrapper">
      <header class="cart-header">
        <h1 class="fw-semibold size-24 primary-100">Meu carrinho</h1>
        <p class="fw-regular size-14 neutral-80">Confira os itens adicionados ao seu carrinho.</p>
      </header>

      <div v-if="isLoading" class="bag-container" style="justify-content: center; padding: 40px">
        <p class="size-16 neutral-60">Carregando carrinho...</p>
      </div>

      <section v-else class="bag-container">
        <div class="items-column" :style="{ width: itens.length === 0 ? '100%' : '65%' }">
          <h2 class="fw-semibold size-18 neutral-100">
            Itens adicionados ao carrinho ({{ itens.length }})
          </h2>

          <div class="cart-items-container">
            <div v-if="itens.length === 0" class="empty-cart-state">
              <img
                src="../../assets/icons/empty-cart.svg"
                alt="Carrinho vazio"
                class="empty-cart-img"
              />
              <span class="fw-semibold size-16 neutral-100">Sem produtos</span>
              <span class="fw-regular size-14 neutral-80"
                >Vá para a loja para achar os produtos que você gosta.</span
              >
            </div>

            <article v-else v-for="item in itens" :key="item.id" class="cart-product-card">
              <div class="product-info-group">
                <img :src="getImagem(item)" :alt="item.produtoNome" class="cart-thumb" />

                <div class="product-texts">
                  <h3 class="fw-semibold size-16 neutral-100">{{ item.produtoNome }}</h3>

                  <p class="fw-regular size-14 neutral-60" style="margin-top: 4px">
                    Tamanho: <span class="fw-medium">{{ item.variacao?.tamanho || 'Único' }}</span>
                  </p>

                  <p class="fw-medium size-14 neutral-80" style="margin-top: 4px">
                    {{ formatarPreco(item.precoUnitario) }}
                  </p>
                </div>
              </div>

              <div class="quantity-selector">
                <button
                  type="button"
                  class="qty-btn"
                  @click="atualizarQuantidade(item, item.quantidade - 1)"
                  :disabled="item.quantidade <= 1"
                >
                  <span>-</span>
                </button>
                <div class="qty-value-container">
                  <span class="qty-txt fw-medium size-16 neutral-100">{{ item.quantidade }}</span>
                </div>
                <button
                  type="button"
                  class="qty-btn"
                  @click="atualizarQuantidade(item, item.quantidade + 1)"
                >
                  <span>+</span>
                </button>
              </div>

              <div class="item-subtotal fw-semibold size-16 neutral-100">
                {{ formatarPreco(item.subtotal) }}
              </div>

              <button type="button" class="remove-item-btn" @click="removerItem(item.id)">
                <img
                  src="../../assets/icons/trash-danger.svg"
                  alt="Remover item"
                  class="icon icon--sm"
                />
              </button>
            </article>
          </div>
        </div>

        <aside class="order-summary" v-if="itens.length > 0">
          <h2 class="fw-semibold size-18 primary-100">Resumo do pedido</h2>

          <div class="summary-row">
            <span class="fw-medium size-16 neutral-80">Subtotal</span>
            <span class="fw-medium size-16 neutral-80">{{ formatarPreco(subtotal) }}</span>
          </div>

          <hr class="hr-secondary" />

          <div class="summary-inputs">
            <div class="card-input">
              <div class="ship-row">
                <div class="ship-field">
                  <div class="field">
                    <div class="field__label-container">
                      <label class="field__label">Calcular frete</label>
                    </div>
                    <input
                      type="text"
                      v-model="cepForm"
                      @input="aplicarMascaraCep"
                      class="input summary-input-bg"
                      placeholder="Insira o CEP"
                      maxlength="9"
                    />
                  </div>
                </div>
                <div class="ship-action">
                  <button
                    type="button"
                    @click="calcularFrete"
                    class="btn btn--sm btn--outline-primary"
                    style="height: 44px; padding: 0 16px"
                  >
                    Calcular
                  </button>
                </div>
              </div>
              <span v-if="frete > 0" class="fw-regular size-14 primary-100 mt-2">
                *Frete: {{ formatarPreco(frete) }}
                <span v-if="prazoFrete" class="neutral-60 size-12">({{ prazoFrete }} dias)</span>
              </span>
            </div>
          </div>

          <hr class="hr-secondary" />

          <div class="summary-row total">
            <span class="fw-medium size-16 neutral-100">Total</span>
            <span class="fw-medium size-16 neutral-100">{{ formatarPreco(totalCalculado) }}</span>
          </div>

          <button type="button" @click="irParaPagamento" class="btn btn--lg btn--primary mt-4">
            Ir para pagamento
          </button>
        </aside>
      </section>
    </div>

    <div class="modal-overlay" :class="{ 'modal-overlay--open': isNotificacaoModalOpen }">
      <div class="modal-box">
        <div class="modal__icon modal__icon--warning">
          <img :src="iconWarningYellow" alt="Atenção" />
        </div>
        <h2 class="modal__title">Aviso do Carrinho</h2>

        <div
          class="modal__description"
          style="display: flex; flex-direction: column; gap: 8px; text-align: center"
        >
          <p v-for="(msg, index) in notificacoesCarrinho" :key="index">
            {{ msg }}
          </p>
        </div>

        <div class="modal__footer">
          <button
            type="button"
            class="btn btn--lg btn--warning w-100"
            @click="fecharModalNotificacao"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../../stores/cartStore.ts'
import { CarrinhoController } from '../../controllers/cliente/carrinho.controller.ts'
import { freteClienteService } from '../../services/cliente/frete.service.ts'
import { normalizeCEP } from '../../utils/masks.ts'

import iconWarningYellow from '../../assets/icons/modal-alert.svg'

const router = useRouter()
const cartStore = useCartStore()

const isLoading = ref(true)
const itens = ref([])

const cepForm = ref('')

const frete = ref(0)
const prazoFrete = ref(null)

const isNotificacaoModalOpen = ref(false)
const notificacoesCarrinho = ref([])

const subtotal = computed(() => {
  return itens.value.reduce((acc, item) => acc + item.subtotal, 0)
})

const totalCalculado = computed(() => {
  const total = subtotal.value + frete.value
  return Math.max(total, 0)
})

const carregarCarrinho = async () => {
  isLoading.value = true
  try {
    const result = await CarrinhoController.get()
    if (result.success) {
      itens.value = result.data.itens || []
      cartStore.setTotalItens(itens.value.reduce((acc, item) => acc + item.quantidade, 0))
      if (result.notificacoes && result.notificacoes.length > 0) {
        notificacoesCarrinho.value = result.notificacoes
        isNotificacaoModalOpen.value = true
      }
    }
  } catch (error) {
    console.error('Erro ao carregar o carrinho:', error)
  } finally {
    isLoading.value = false
  }
}

const atualizarQuantidade = async (item, novaQtd) => {
  if (novaQtd < 1) return
  try {
    const response = await CarrinhoController.updateItem(item.id, novaQtd)
    if (response.success) await carregarCarrinho()
  } catch (error) {
    alert('Erro ao atualizar quantidade')
  }
}

const removerItem = async (itemId) => {
  try {
    const response = await CarrinhoController.removeItem(itemId)
    if (response.success) await carregarCarrinho()
  } catch (error) {
    alert('Erro ao remover item')
  }
}

const fecharModalNotificacao = () => {
  isNotificacaoModalOpen.value = false
  notificacoesCarrinho.value = []
}


const aplicarMascaraCep = (e) => {
  cepForm.value = normalizeCEP(e.target.value)
}

const calcularFrete = async () => {
  const cepLimpo = cepForm.value.replace(/\D/g, '')
  if (cepLimpo.length !== 8) {
    alert('Digite um CEP válido com 8 dígitos.')
    return
  }

  try {
    const response = await freteClienteService.calcular(cepLimpo)
    if (response.data) {
      frete.value = Number(response.data.valor || 0)
      prazoFrete.value = response.data.prazoDias
    }
  } catch (error) {
    console.error('Erro ao calcular frete', error)
    alert('Não foi possível calcular o frete para este CEP.')
  }
}

const irParaPagamento = () => {
  sessionStorage.setItem(
    'checkout_resumo',
    JSON.stringify({
      frete: frete.value,
      cupomPromocional: null,
      cuponsTrocaAplicados: [],
    }),
  )
  router.push('/cliente/checkout')
}

const formatarPreco = (valor) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor || 0)
}

const getImagem = (item) => {
  return item.imagemUrlCompleta || '../assets/img/products/product-placeholder.png'
}

onMounted(() => carregarCarrinho())
</script>

<style scoped>

.cart-page {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 40px 60px;
  gap: 40px;
  margin-top: 0;
  height: auto;
  background-color: var(--white);
}

.cart-content-wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.cart-header {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.bag-container {
  width: 100%;
  display: flex;
  flex-direction: row;
  gap: 24px;
  align-items: flex-start;
}

/* Coluna de Itens (Ajuste dinâmico de largura no HTML) */
.items-column {
  display: flex;
  flex-direction: column;
  gap: 24px;
  transition: width 0.3s ease;
}

.cart-items-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* Card do produto */
.cart-product-card {
  width: 100%;
  height: 120px;
  padding: 16px;
  border-radius: 24px;
  border: 1px solid var(--neutral-20);
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  box-sizing: border-box;
}

.product-info-group {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16px;
}

.cart-thumb {
  width: 88px;
  height: 88px;
  object-fit: contain;
  background-color: var(--white-gray);
  border-radius: 8px;
}

.product-texts {
  display: flex;
  flex-direction: column;
}

/* Seletor Quantidade Carrinho (Estilo Pílula) */
.quantity-selector {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 32px;
}

.qty-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background-color: var(--white);
  color: var(--primary-100);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  font-size: 20px;
  line-height: 1;
  border: 1px solid var(--neutral-20);
}

.qty-btn span {
  margin-top: -2px;
}

.qty-btn:hover:not(:disabled) {
  background-color: var(--white-gray);
}

.qty-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.qty-value-container {
  min-width: 40px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--white);
  padding: 0 8px;
}

.item-subtotal {
  width: 100px;
  text-align: right;
}

.remove-item-btn {
  background: none;
  border: none;
  cursor: pointer;
  transition: opacity 0.2s;
  padding: 8px;
}
.remove-item-btn:hover {
  opacity: 0.7;
}

/* =========================
   Estado Vazio (Empty State)
========================= */
.empty-cart-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 60px 0;
  width: 100%;
  gap: 8px;
}

.empty-cart-img {
  width: 228px;
  height: 252px;
  margin-bottom: 16px;
}

/* =========================
   Resumo do Pedido (DIREITA)
========================= */
.order-summary {
  width: 35%;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background-color: #f0f4f8;
  border-radius: 12px;
  box-sizing: border-box;
  align-self: flex-start;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.hr-secondary {
  border: none;
  border-top: 1px solid var(--secondary-40);
  width: 100%;
  margin: 0;
}

/* Inputs e Botões do Resumo */
.summary-inputs {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card-input {
  display: flex;
  flex-direction: column;
}

.ship-row {
  display: flex;
  align-items: flex-end;
  gap: 12px;
}

.ship-field {
  flex: 1;
}

.summary-input-bg {
  background-color: var(--white);
  border: 1px solid var(--neutral-40);
  border-radius: 8px;
  width: 100%;
}

.btn--outline-primary {
  background-color: var(--white);
  color: var(--primary-100);
  border: 1px solid var(--primary-100);
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn--outline-primary:hover {
  background-color: var(--primary-100);
  color: var(--white);
}

.mt-2 {
  margin-top: 8px;
}
.mt-4 {
  margin-top: 24px;
}
</style>
