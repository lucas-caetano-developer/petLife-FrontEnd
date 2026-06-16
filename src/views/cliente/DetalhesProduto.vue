<template>
  <div class="product-details-page" v-if="!isLoading">
    <div class="back-container" @click="voltarParaLoja" style="cursor: pointer">
      <img src="../../assets/icons/arrow-left-secondary.svg" alt="Voltar" />
      <span class="fw-regular size-16">Voltar para a loja</span>
    </div>

    <section class="product-main-info">
      <img :src="produto.imagemUrlCompleta" :alt="produto.nome" class="product-hero-img" />

      <div class="vertical-separator">
        <hr class="hr-vertical" />
      </div>

      <div class="details-container">
        <h1 class="fw-medium size-20 neutral-100">
          {{ produto.nome || 'Carregando...' }}
        </h1>

        <span class="fw-medium size-20 primary-100">
          {{ precoExibicao }}
        </span>

        <div class="status-info">
          <span class="fw-regular size-14 neutral-80"> Código: {{ produto.id || '...' }} </span>
          <span class="fw-medium size-14" :class="temEstoqueGeral ? 'success' : 'danger'">
            {{ temEstoqueGeral ? 'Em estoque' : 'Sem estoque' }}
          </span>
        </div>

        <div class="dropdown" v-if="temVariacoes" :class="{ 'dropdown--open': isDropdownOpen }">
          <div class="dropdown__header" @click="toggleDropdown">
            <span class="dropdown__selected">
              {{
                formatarLabelVariacao(variacaoSelecionada?.tamanho || variacaoSelecionada?.volume)
              }}
            </span>
            <div class="dropdown__icon">
              <img src="../../assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
            </div>
          </div>

          <div class="dropdown__list" v-show="isDropdownOpen">
            <div
              v-for="varItem in produto.variacoes"
              :key="varItem.id"
              class="dropdown__option"
              :class="{ 'neutral-40': varItem.saldoAtual <= 0 }"
              :style="varItem.saldoAtual <= 0 ? 'pointer-events: none; opacity: 0.6;' : ''"
              @click="selecionarVariacao(varItem)"
            >
              {{ formatarLabelVariacao(varItem.tamanho || varItem.volume) }}
              {{ varItem.saldoAtual <= 0 ? '(Esgotado)' : '' }}
            </div>
          </div>
        </div>

        <div class="actions-container" v-if="temEstoqueGeral">
          <div class="quantity-selector">
            <button
              type="button"
              class="qty-btn qty-btn--minus"
              @click="decrementar"
              :disabled="quantidade <= 1 || isAddingToCart"
            >
              <span>-</span>
            </button>

            <div class="qty-value-container">
              <span class="qty-txt fw-medium size-16 neutral-100">{{ quantidade }}</span>
            </div>

            <button
              type="button"
              class="qty-btn qty-btn--plus"
              @click="incrementar"
              :disabled="
                (variacaoSelecionada && quantidade >= variacaoSelecionada.saldoAtual) ||
                isAddingToCart
              "
            >
              <span>+</span>
            </button>
          </div>

          <button
            type="button"
            class="btn btn--lg btn--secondary btn-add-cart"
            @click="adicionarAoCarrinho"
            :disabled="
              !variacaoSelecionada || variacaoSelecionada.saldoAtual <= 0 || isAddingToCart
            "
          >
            <img src="../../assets/icons/cart-white.svg" class="icon--sm" />
            {{ isAddingToCart ? 'Adicionando...' : 'Adicionar ao carrinho' }}
          </button>
        </div>

        <p v-else class="fw-medium size-14 danger" style="margin-top: 16px">
          Este produto não está disponível no momento.
        </p>
      </div>
    </section>

    <hr class="hr-divider" />

    <section class="info-section">
      <h2 class="fw-medium size-20 neutral-100">Descrição</h2>
      <p class="fw-regular size-14 neutral-80">
        {{ produto.descricao || 'Nenhuma descrição disponível.' }}
      </p>
    </section>

    <hr class="hr-divider" />

    <section class="info-section">
      <h2 class="fw-medium size-20 neutral-100">Especificações</h2>
      <p class="fw-regular size-14 neutral-80" v-html="especificacoesFormatadas"></p>
    </section>

    <hr class="hr-divider" />

    <section class="reviews-section">
      <div class="reviews-header">
        <h2 class="fw-medium size-20 neutral-100">Avaliações de clientes</h2>
      </div>

      <div v-if="loadingAvaliacoes" class="size-14 neutral-80 mt-2">Carregando avaliações...</div>

      <div
        v-else-if="!avaliacoesResumo || avaliacoesResumo.totalAvaliacoes === 0"
        style="display: flex; flex-direction: column; gap: 24px"
        class="mt-2"
      >
        <p class="size-14 neutral-80">Ainda não existem avaliações para este produto.</p>
      </div>

      <div v-else class="reviews-list mt-3">
        <div class="rating-summary mb-4">
          <span class="fw-bold size-24 warning"
            >⭐ {{ avaliacoesResumo.mediaGeral?.toFixed(1) || '5.0' }}</span
          >
          <span class="size-14 neutral-60"
            >({{ avaliacoesResumo.totalAvaliacoes }} avaliações)</span
          >
        </div>

        <div class="review-item" v-for="av in avaliacoesResumo.avaliacoes" :key="av.id">
          <div class="review-item-header">
            <div class="stars-selection">
              <img
                v-for="star in 5"
                :key="star"
                :src="star <= av.nota ? iconStarFill : iconStarOutline"
                class="icon-16"
              />
            </div>
            <span class="fw-medium size-14 neutral-100" style="margin-left: 8px">{{
              av.nomeCliente
            }}</span>
            <span class="fw-regular size-12 neutral-60" style="margin-left: auto">{{
              formatarData(av.data)
            }}</span>
          </div>
          <p class="fw-regular size-14 neutral-80 mt-2">{{ av.comentario }}</p>
        </div>
      </div>
    </section>
  </div>

  <div v-else class="product-details-page LoaderContainer">
    <p class="size-16 neutral-60">Carregando detalhes do produto...</p>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'
import { DominioController } from '@/controllers/shared/dominio.controller.ts'
import { useRoute, useRouter } from 'vue-router'
import { VitrineController } from '../../controllers/cliente/vitrine.controller.ts'
import { CarrinhoController } from '../../controllers/cliente/carrinho.controller.ts'
import { AvaliacaoController } from '../../controllers/cliente/avaliacao.controller.ts'
import { useCartStore } from '../../stores/cartStore.ts'

import iconStarFill from '../../assets/icons/star-fill.svg'
import iconStarOutline from '../../assets/icons/star-line.svg'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()

const isLoading = ref(true)
const isAddingToCart = ref(false)
const produto = ref({})
const isDropdownOpen = ref(false)
const variacaoSelecionada = ref(null)
const quantidade = ref(1)
const dominiosGerais = ref([])

const formatarLabelVariacao = (valor) => {
  if (!valor) return 'Selecione a variação'
  const encontrado = dominiosGerais.value.find((d) => d.value === valor)
  return encontrado ? encontrado.label : valor
}

const avaliacoesResumo = ref(null)
const loadingAvaliacoes = ref(true)

const carregarProdutoEAvaliacoes = async () => {
  isLoading.value = true
  const idProduto = route.params.id

  try {
    const resultadoProduto = await VitrineController.detalhes(idProduto)
    if (resultadoProduto.success) {
      produto.value = resultadoProduto.data

      if (produto.value.variacoes?.length > 0) {
        const ordenadas = [...produto.value.variacoes].sort(
          (a, b) => b.precoVendaAtual - a.precoVendaAtual,
        )
        variacaoSelecionada.value = ordenadas[0]
      }
    } else {
      alert(resultadoProduto.message)
      voltarParaLoja()
      return
    }

    await fetchAvaliacoes(idProduto)
  } catch (error) {
    console.error('Erro na API:', error)
  } finally {
    isLoading.value = false
  }
}

const fetchAvaliacoes = async (idProduto) => {
  loadingAvaliacoes.value = true
  try {
    const res = await AvaliacaoController.listarPorProduto(idProduto)
    if (res.success) {
      avaliacoesResumo.value = res.data
    }
  } catch (err) {
    console.error('Erro ao carregar avaliações', err)
  } finally {
    loadingAvaliacoes.value = false
  }
}

const temEstoqueGeral = computed(() => {
  return produto.value.variacoes?.some((v) => v.saldoAtual > 0) || false
})

const temVariacoes = computed(() => produto.value.variacoes?.length > 0)

const precoExibicao = computed(() => {
  const valor = variacaoSelecionada.value?.precoVendaAtual || 0
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor)
})

const especificacoesFormatadas = computed(() => {
  if (!produto.value.especificacoes) return 'Nenhuma especificação disponível.'
  return produto.value.especificacoes.replace(/\\n/g, '<br>').replace(/\n/g, '<br>')
})

const formatarData = (dataStr) => {
  if (!dataStr) return ''
  const date = new Date(dataStr)
  return isNaN(date.getTime()) ? '' : date.toLocaleDateString('pt-BR')
}

const selecionarVariacao = (variacao) => {
  if (variacao.saldoAtual > 0) {
    variacaoSelecionada.value = variacao
    isDropdownOpen.value = false
    quantidade.value = 1
  }
}

const incrementar = () => {
  const estoqueDisponivel = variacaoSelecionada.value?.saldoAtual || 1
  if (quantidade.value < estoqueDisponivel) {
    quantidade.value++
  }
}

const decrementar = () => {
  if (quantidade.value > 1) {
    quantidade.value--
  }
}

const toggleDropdown = () => {
  isDropdownOpen.value = !isDropdownOpen.value
}
const voltarParaLoja = () => {
  router.push('/cliente/loja')
}

const adicionarAoCarrinho = async () => {
  if (!variacaoSelecionada.value) return

  isAddingToCart.value = true

  try {
    const payload = {
      variacaoId: variacaoSelecionada.value.id,
      quantidade: quantidade.value,
    }

    const response = await CarrinhoController.addItem(payload)

    if (response.success) {
      let qtdTotal = 0
      if (response.data && response.data.itens) {
        qtdTotal = response.data.itens.reduce((acc, item) => acc + item.quantidade, 0)
      } else {
        const cartResponse = await CarrinhoController.get()
        if (cartResponse.success && cartResponse.data && cartResponse.data.itens) {
          qtdTotal = cartResponse.data.itens.reduce((acc, item) => acc + item.quantidade, 0)
        }
      }

      cartStore.setTotalItens(qtdTotal)
      alert('Produto adicionado ao carrinho com sucesso!')
      router.push('/cliente/carrinho')
    } else {
      alert(response.message || 'Erro ao adicionar o produto ao carrinho.')
    }
  } catch (error) {
    console.error('Erro na API do Carrinho:', error)
    alert('Não foi possível comunicar com o servidor.')
  } finally {
    isAddingToCart.value = false
  }
}

const carregarDominios = async () => {
  try {
    const res = await DominioController.getAll()
    if (res.success && res.data) {
      dominiosGerais.value = [...(res.data.volumes || []), ...(res.data.tamanhos || [])]
    }
  } catch (err) {
    console.error('Erro ao carregar domínios', err)
  }
}

onMounted(() => {
  carregarDominios()
  carregarProdutoEAvaliacoes()
})
</script>

<style scoped>
.product-details-page {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 40px 60px;
  background-color: var(--white);
  box-sizing: border-box;
}

.LoaderContainer {
  align-items: center;
  justify-content: center;
}

.back-container {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 40px;
  transition: opacity 0.2s;
}
.back-container:hover {
  opacity: 0.7;
}

.product-main-info {
  display: flex;
  flex-direction: row;
  gap: 40px;
  height: 328px;
}

.product-hero-img {
  width: 328px;
  height: 328px;
  object-fit: contain;
  background-color: var(--white-gray);
  border-radius: 8px;
}

.vertical-separator {
  width: 80px;
  display: flex;
  justify-content: center;
}

.hr-vertical {
  border: none;
  border-left: 1px solid var(--neutral-20);
  height: 100%;
}

.details-container {
  width: 409px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.status-info {
  display: flex;
  gap: 16px;
}

.actions-container {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  margin-top: 8px;
}

.btn-add-cart {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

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
  background-color: var(--secondary-100);
  color: var(--white);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition:
    background-color 0.2s,
    opacity 0.2s;
  padding: 0;
  font-size: 20px;
  font-weight: bold;
  line-height: 1;
}

.qty-btn span {
  margin-top: -2px;
}

.qty-btn:hover:not(:disabled) {
  filter: brightness(1.1);
}

.qty-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background-color: var(--neutral-40);
}

.qty-value-container {
  min-width: 44px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--neutral-20);
  border-radius: 8px;
  background-color: var(--white);
  padding: 0 8px;
}

.qty-txt {
  line-height: 1;
}

.hr-divider {
  border: none;
  border-top: 1px solid var(--neutral-20);
  margin: 40px 0;
}

.info-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.reviews-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.reviews-header {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* ESTILO DA LISTA DE AVALIAÇÕES */
.reviews-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.rating-summary {
  display: flex;
  align-items: center;
  gap: 8px;
}

.review-item {
  display: flex;
  flex-direction: column;
  padding: 16px 0;
  border-bottom: 1px solid var(--neutral-20);
}

.review-item:last-child {
  border-bottom: none;
}

.review-item-header {
  display: flex;
  align-items: center;
}

.icon-16 {
  width: 16px;
  height: 16px;
}

.stars-selection {
  display: flex;
  gap: 4px;
}

/* Dropdown */
.dropdown {
  position: relative;
  width: 100%;
}
.dropdown__header {
  height: 42px;
  padding: 0 16px;
  border: 1px solid var(--neutral-20);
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
.dropdown__icon {
  display: flex;
  align-items: center;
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
  border: 1px solid var(--neutral-20);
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
.warning {
  color: var(--warning, #d97706);
}
</style>
