<template>
  <div class="success-page-wrapper" v-if="!isLoading">
    <div
      class="back-container"
      @click="voltarParaPedidos"
      style="cursor: pointer; margin-bottom: 24px"
    >
      <img
        src="../../assets/icons/arrow-left-secondary.svg"
        alt="Voltar"
        style="margin-right: 8px"
      />
      <span class="fw-regular size-16">Voltar para meus pedidos</span>
    </div>

    <section class="success-banner" :class="bannerConfig.bgClass">
      <div
        style="
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-bottom: 8px;
        "
      >
        <img :src="bannerConfig.icon" alt="Status" style="width: 28px; height: 28px" />
        <h1 class="fw-semibold size-20" :class="bannerConfig.textClass">
          {{ bannerConfig.title }}
        </h1>
      </div>
      <p class="fw-regular size-14" :class="bannerConfig.textClass">
        {{ bannerConfig.description }}
      </p>
    </section>

    <section v-if="isAguardandoPagamento" class="payment-retry-section">
      <div class="retry-card">
        <h2 class="fw-bold size-18 danger mb-2">Ação Necessária: Atualizar Pagamento</h2>
        <p class="size-14 neutral-80 mb-4">
          O seu pagamento está pendente ou foi recusado. Por favor, selecione um novo cartão de
          crédito para concluir a compra ou cancele o pedido.
        </p>

        <div class="field" style="max-width: 400px; margin-top: 16px">
          <label class="field__label">Selecione o Cartão</label>
          <div class="dropdown" :class="{ 'dropdown--open': isDropdownCartoesOpen }">
            <div class="dropdown__header" @click="isDropdownCartoesOpen = !isDropdownCartoesOpen">
              <span
                class="dropdown__selected"
                :class="{ 'dropdown__selected--placeholder': !selectedCard }"
              >
                {{
                  selectedCard
                    ? `**** **** **** ${selectedCard.ultimos4 || selectedCard.numeroCartao?.slice(-4) || '****'} (${selectedCard.nomeImpresso})`
                    : 'Selecione um cartão salvo'
                }}
              </span>
              <div class="dropdown__icon">
                <img src="../../assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
              </div>
            </div>
            <div class="dropdown__list" v-show="isDropdownCartoesOpen">
              <div
                v-for="c in cartoesCliente"
                :key="c.id"
                class="dropdown__option"
                @click="selecionarCartao(c)"
              >
                **** **** **** {{ c.ultimos4 || c.numeroCartao?.slice(-4) || '****' }} ({{
                  c.nomeImpresso
                }})
              </div>
              <div class="dropdown__option add-new-link" @click="irParaAdicionarCartao">
                + Adicionar novo cartão no Perfil
              </div>
            </div>
          </div>
        </div>

        <div class="retry-actions">
          <button
            class="btn btn--lg btn--danger-soft btn-auto"
            @click="abrirModalCancelamento"
            :disabled="isProcessing"
          >
            Cancelar Compra
          </button>
          <button
            class="btn btn--lg btn--primary btn-auto"
            @click="handlePagarNovamente"
            :disabled="!selectedCard || isProcessing"
          >
            {{ isProcessing ? 'Processando...' : 'Pagar Novamente' }}
          </button>
        </div>
      </div>
    </section>

    <section class="order-details-card" v-if="!pedido">
      <div style="text-align: center; padding: 40px 0">
        <h2 class="fw-semibold size-20 neutral-100">Nenhum pedido encontrado.</h2>
        <p class="fw-regular size-14 neutral-80 mt-2">
          Não foi possível carregar os detalhes do seu pedido.
        </p>
      </div>
    </section>

    <section class="order-details-card" v-else>
      <header class="order-header">
        <h2 class="fw-semibold size-20 primary-100">Detalhes do pedido #{{ pedido.id }}</h2>
        <p class="fw-regular size-14 neutral-80">
          Realizado a {{ formatarData(pedido.dataPedido || pedido.createdAt) }} - Status:
          <span class="fw-medium secondary-100">{{ formatarStatus(pedido.status) }}</span>
        </p>
      </header>

      <div class="exchange-banner mt-3" v-if="podeSolicitarTroca && !isPedidoDerivadoDeTroca">
        <div class="exchange-text">
          <p class="fw-semibold size-16 neutral-100">Algum problema com os produtos?</p>
          <p class="fw-regular size-14 neutral-80 mt-1">
            Você tem direito a solicitar a troca ou devolução de itens que já foram entregues no seu
            endereço.
          </p>
        </div>

        <div class="exchange-action-wrapper">
          <button
            class="btn btn--lg btn--primary"
            style="box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1); padding: 0 24px"
            @click="abrirModalTroca"
          >
            Solicitar Troca
          </button>
        </div>
      </div>

      <hr class="hr-divider" />

      <div class="order-info-grid">
        <div class="info-block">
          <h3 class="fw-semibold size-16 neutral-100 mb-2">A enviar para</h3>

          <template v-if="pedido.enderecoEntrega">
            <p class="fw-regular size-14 neutral-80">
              {{ pedido.enderecoEntrega.nomeIdentificacao || 'Endereço de entrega' }}
            </p>
            <p class="fw-regular size-14 neutral-80">
              {{ pedido.enderecoEntrega.logradouro }}, {{ pedido.enderecoEntrega.numero }}
              <span v-if="pedido.enderecoEntrega.bairro">
                - {{ pedido.enderecoEntrega.bairro }}</span
              >
            </p>
            <p class="fw-regular size-14 neutral-80">
              {{ pedido.enderecoEntrega.cidade?.nome }},
              {{ pedido.enderecoEntrega.cidade?.estado?.uf }} |
              {{ mascaraCep(pedido.enderecoEntrega.cep) }}
            </p>
          </template>
          <p v-else class="fw-regular size-14 neutral-80">Morada não disponível.</p>
        </div>

        <div class="vertical-divider"></div>

        <div class="info-block">
          <h3 class="fw-semibold size-16 neutral-100 mb-2">Pagamento</h3>

          <ul class="payment-list">
            <li
              v-if="isPedidoDerivadoDeTroca"
              class="fw-medium size-14 primary-100"
              style="display: flex; flex-direction: column; gap: 4px"
            >
              <span>🔄 Pedido de Troca/Devolução</span>
              <span class="fw-regular size-12 neutral-80" style="line-height: 1.4">
                Este registro foi gerado automaticamente para acompanhar a devolução dos seus itens.
                Não há cobranças financeiras adicionais nesta etapa.
              </span>
            </li>

            <li
              v-else-if="!pedido.pagamentos || pedido.pagamentos.length === 0"
              class="fw-regular size-14 neutral-80"
            >
              Nenhuma informação de pagamento encontrada.
            </li>

            <li
              v-else
              v-for="pagamento in pedido.pagamentos"
              :key="pagamento.id"
              class="fw-regular size-14 neutral-80"
            >
              <span>{{ formatarNomePagamento(pagamento) }}</span>
              <span class="val fw-medium" :class="{ danger: isCupomDesconto(pagamento.metodo) }">
                {{ isCupomDesconto(pagamento.metodo) ? '-' : ''
                }}{{ formatarPreco(pagamento.valor) }}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <hr class="hr-divider" />

      <div class="items-section">
        <h3 class="fw-semibold size-16 primary-100 mb-2">
          Itens {{ isPedidoDerivadoDeTroca ? 'em devolução' : 'comprados' }}
        </h3>

        <div class="purchased-item-container">
          <p
            v-if="!pedido.itens || pedido.itens.length === 0"
            class="fw-regular size-14 neutral-80"
            style="padding-left: 6px"
          >
            Nenhum item encontrado.
          </p>

          <div v-else v-for="item in pedido.itens" :key="item.id" class="purchased-item">
            <img :src="obterImagemItem(item)" :alt="obterNomeProduto(item)" class="item-thumb" />

            <div class="item-value">
              <div class="item-info">
                <p class="fw-semibold size-14 neutral-100">
                  {{ obterNomeProduto(item) }}
                </p>
                <p class="fw-regular size-14 neutral-80">
                  Tamanho/Vol: {{ item.variacao?.tamanho || item.variacao?.volume || 'Único' }}
                </p>
                <p class="fw-regular size-14 neutral-80">
                  Quantidade: {{ item.quantidade }} | Unitário:
                  {{ formatarPreco(item.precoUnitario) }}
                </p>

                <div
                  v-if="(item.quantidadeTrocada || 0) > 0"
                  class="badge-container mt-1"
                  style="display: flex; align-items: center; flex-wrap: wrap; gap: 8px"
                >
                  <span
                    v-if="item.quantidadeTrocada === item.quantidade"
                    class="badge-custom badge-purple-fill"
                  >
                    🔄 Trocado Integralmente
                  </span>
                  <span v-else class="badge-custom badge-purple-outline">
                    🔄 Troca Parcial ({{ item.quantidadeTrocada }} de {{ item.quantidade }} un.)
                  </span>

                  <span
                    v-if="obterIdPedidoTroca(item)"
                    class="fw-medium size-12 primary-100"
                    style="cursor: pointer; text-decoration: underline"
                    @click="navegarParaPedido(obterIdPedidoTroca(item))"
                  >
                    Ver pedido #{{ obterIdPedidoTroca(item) }}
                  </span>
                </div>

                <button
                  v-if="
                    pedido.status === 'ENTREGUE' &&
                    !isPedidoDerivadoDeTroca &&
                    item.quantidade - (item.quantidadeTrocada || 0) > 0
                  "
                  type="button"
                  class="btn btn--sm btn--outline-primary mt-2"
                  style="width: max-content; height: 32px; padding: 0 12px; font-size: 12px"
                  @click="abrirModalAvaliacao(item)"
                >
                  ⭐ Avaliar Produto
                </button>
              </div>

              <span class="fw-semibold size-14 neutral-100 price">
                {{ formatarPreco(Number(item.quantidade) * Number(item.precoUnitario)) }}
              </span>
            </div>
          </div>
        </div>

        <hr class="hr-divider" />

        <div class="final-summary-box">
          <div class="summary-row">
            <span class="fw-regular size-14 neutral-80">Subtotal Produtos</span>
            <span class="fw-regular size-14 neutral-80">{{ formatarPreco(subtotalItens) }}</span>
          </div>

          <div class="summary-row" v-if="!isPedidoDerivadoDeTroca || pedido.valorFrete > 0">
            <span class="fw-regular size-14 neutral-80">Frete</span>
            <span class="fw-regular size-14 neutral-80">{{
              formatarPreco(pedido.valorFrete)
            }}</span>
          </div>

          <div class="summary-row" v-if="descontosTotais > 0">
            <span class="fw-medium size-14 danger">Descontos Aplicados</span>
            <span class="fw-medium size-14 danger">-{{ formatarPreco(descontosTotais) }}</span>
          </div>

          <div class="summary-row total">
            <span class="fw-bold size-20 neutral-100">
              {{ isPedidoDerivadoDeTroca ? 'Valor em Troca' : 'Total pago' }}
            </span>
            <span class="fw-bold size-20 neutral-100">
              {{ formatarPreco(isPedidoDerivadoDeTroca ? subtotalItens : valorTotalPago) }}
            </span>
          </div>

          <div class="summary-row troco-gerado" v-if="infoCupomGerado">
            <div class="troco-text-group">
              <span class="fw-bold size-14 success">Cupom de Troca Gerado! 🎁</span>
              <span class="fw-regular size-12 success"
                >A sua troca foi concluída e o valor de {{ infoCupomGerado.valor }} foi
                disponibilizado na sua carteira.</span
              >
            </div>
            <span class="fw-bold size-14 success" style="text-align: right">{{
              infoCupomGerado.codigo
            }}</span>
          </div>
        </div>
      </div>
    </section>

    <div class="modal-overlay" :class="{ 'modal-overlay--open': isCancelModalOpen }">
      <div class="modal-box">
        <div class="modal__icon modal__icon--warning">
          <img src="../../assets/icons/modal-alert.svg" alt="Atenção" />
        </div>
        <h2 class="modal__title">Cancelar Pedido?</h2>
        <p class="modal__description">
          Tem certeza que deseja cancelar este pedido? Quaisquer cupons utilizados retornarão para a
          sua carteira, podendo ser usados novamente.
        </p>
        <div class="modal__footer">
          <button
            type="button"
            class="btn btn--lg btn--warning-soft"
            @click="isCancelModalOpen = false"
            :disabled="isProcessing"
          >
            Não, voltar
          </button>
          <button
            type="button"
            class="btn btn--lg btn--warning"
            @click="efetivarCancelamento"
            :disabled="isProcessing"
          >
            {{ isProcessing ? 'Cancelando...' : 'Sim, cancelar' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Troca (Aprimorado com Devolução Total) -->
    <div class="modal-overlay" :class="{ 'modal-overlay--open': isModalTrocaOpen }">
      <div class="modal-box modal-box--large">
        <header class="modal__header-custom">
          <h2 class="fw-semibold size-20 neutral-100">Solicitar Troca ou Devolução</h2>
          <p class="size-14 neutral-80 mt-1">
            Selecione os itens que deseja trocar, a quantidade e informe o motivo.
          </p>
        </header>

        <div class="modal__content-custom">
          <div style="display: flex; justify-content: flex-end; width: 100%">
            <button
              v-if="!isDevolucaoTotal"
              class="btn btn--sm btn--success-soft"
              style="height: 36px; padding: 0 16px"
              @click="ativarDevolucaoTotal"
            >
              Devolver Pedido Completo
            </button>
            <button
              v-else
              class="btn btn--sm btn--danger-soft"
              style="height: 36px; padding: 0 16px"
              @click="cancelarDevolucaoTotal"
            >
              Cancelar Seleção Total
            </button>
          </div>

          <div v-for="it in itensTroca" :key="it.pedidoItemId" class="troca-item-card">
            <div class="troca-item-header">
              <label class="checkbox-container" :class="{ 'disabled-checkbox': isDevolucaoTotal }">
                <input
                  type="checkbox"
                  class="checkbox-input"
                  v-model="it.selected"
                  :disabled="isDevolucaoTotal"
                />
                <div class="checkmark"></div>
              </label>

              <img :src="it.imagem" class="item-thumb-sm" />

              <div class="item-info">
                <span class="fw-medium size-14 neutral-100">{{ it.nome }}</span>
                <span class="size-12 neutral-60"
                  >Disponível para troca: {{ it.maxQuantidade }} un.</span
                >
                <span
                  v-if="it.quantidadeTotalOriginal > it.maxQuantidade"
                  class="size-12 purple-100 fw-medium"
                >
                  ({{ it.quantidadeTotalOriginal - it.maxQuantidade }} un. já devolvidas)
                </span>
              </div>
            </div>

            <div class="troca-item-body" v-if="it.selected">
              <div class="field">
                <label class="field__label">Quantidade a devolver</label>
                <input
                  type="number"
                  class="input w-100"
                  v-model="it.quantidade"
                  min="1"
                  :max="it.maxQuantidade"
                  :disabled="isDevolucaoTotal"
                />
              </div>

              <div class="field mt-2" v-if="!isDevolucaoTotal">
                <label class="field__label">Qual o motivo da troca/devolução?</label>
                <textarea
                  class="input input--textarea w-100"
                  v-model="it.motivo"
                  placeholder="Descreva o motivo (ex: defeito, tamanho pequeno, desistencia)..."
                  style="min-height: 80px"
                ></textarea>
              </div>
            </div>
          </div>

          <div
            v-if="isDevolucaoTotal"
            class="mt-3"
            style="
              background-color: var(--white-gray);
              padding: 16px;
              border-radius: 8px;
              border: 1px dashed var(--primary-100);
            "
          >
            <label class="field__label fw-semibold" style="color: var(--primary-100)"
              >Qual o motivo da devolução completa?</label
            >
            <textarea
              class="input input--textarea w-100 mt-2"
              v-model="motivoGeral"
              placeholder="Justifique o motivo de estar devolvendo todo o pedido de uma só vez (ex: me arrependi da compra, os produtos não serviram)..."
              style="min-height: 100px; background-color: var(--white)"
            ></textarea>
          </div>
        </div>

        <footer class="modal__footer w-100 mt-4">
          <button
            class="btn btn--lg btn--white-primary border-primary"
            @click="fecharModalTroca"
            :disabled="isProcessingTroca"
          >
            Cancelar
          </button>
          <button
            class="btn btn--lg btn--primary"
            @click="enviarSolicitacaoTroca"
            :disabled="isProcessingTroca"
          >
            {{ isProcessingTroca ? 'Enviando...' : 'Enviar Solicitação' }}
          </button>
        </footer>
      </div>
    </div>

    <div class="modal-overlay" :class="{ 'modal-overlay--open': isSuccessModalTrocaOpen }">
      <div class="modal-box">
        <div class="modal__icon modal__icon--success">
          <img
            src="../../assets/icons/modal-success.svg"
            alt="Sucesso"
            style="width: 28px; height: 28px"
          />
        </div>
        <h2 class="modal__title">Solicitação Enviada!</h2>
        <p class="modal__description">
          Sua solicitação de troca foi enviada para análise com sucesso.
        </p>

        <div
          v-if="idNovoPedidoGerado"
          style="
            background-color: var(--white-gray);
            padding: 16px;
            border-radius: 8px;
            width: 100%;
            margin-top: 8px;
            text-align: left;
          "
        >
          <p class="size-14 neutral-80 fw-medium">
            Um novo pedido foi gerado para acompanhar sua devolução:
          </p>
          <p class="size-16 primary-100 fw-bold mt-1">Pedido #{{ idNovoPedidoGerado }}</p>
        </div>

        <div class="modal__footer">
          <button
            type="button"
            class="btn btn--lg btn--primary w-100"
            @click="fecharModalSucessoTroca"
          >
            Entendi
          </button>
        </div>
      </div>
    </div>

    <div class="modal-overlay" :class="{ 'modal-overlay--open': isReviewModalOpen }">
      <form class="modal-container-evaluation" @submit.prevent="enviarAvaliacao">
        <h2 class="fw-medium size-20 neutral-100">Avaliar Produto</h2>

        <p class="fw-regular size-14 neutral-60 mt-1">
          Como foi sua experiência com o produto <strong>{{ itemSendoAvaliado?.nome }}</strong
          >?
        </p>

        <div class="evaluation-row mt-3">
          <span class="fw-regular size-14 neutral-100">Sua Nota:</span>
          <div class="stars-selection">
            <img
              v-for="star in 5"
              :key="star"
              :src="star <= avaliacaoForm.nota ? iconStarFill : iconStarOutline"
              class="icon-24"
              style="cursor: pointer"
              @click="avaliacaoForm.nota = star"
            />
          </div>
        </div>

        <div class="field mt-3">
          <div class="input-container--scroll">
            <textarea
              v-model="avaliacaoForm.comentario"
              class="input--textarea"
              placeholder="Escreva seu comentário aqui..."
            ></textarea>
          </div>
        </div>

        <div class="modal-actions-row mt-4">
          <button
            type="button"
            @click="fecharModalAvaliacao"
            class="btn btn--lg btn--white-primary border-primary"
            :disabled="isSendingReview"
          >
            Cancelar
          </button>
          <button type="submit" class="btn btn--lg btn--primary" :disabled="isSendingReview">
            {{ isSendingReview ? 'Enviando...' : 'Confirmar' }}
          </button>
        </div>
      </form>
    </div>
  </div>

  <div v-else style="display: flex; align-items: center; justify-content: center; height: 60vh">
    <p class="size-16 neutral-80">A carregar detalhes do pedido...</p>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { PedidoClienteController } from '../../controllers/cliente/pedido-cliente.controller.ts'
import { CartaoController } from '../../controllers/cliente/cartao.controller.ts'
import { TrocaClienteController } from '../../controllers/cliente/troca-cliente.controller.ts'
import { AvaliacaoController } from '../../controllers/cliente/avaliacao.controller.ts'
import { assetsHelper } from '../../utils/assets.ts'

import iconCheckGreen from '../../assets/icons/modal-success.svg'
import iconAlertRed from '../../assets/icons/modal-error.svg'
import iconWarningYellow from '../../assets/icons/modal-alert.svg'
import iconStarFill from '../../assets/icons/star-fill.svg'
import iconStarOutline from '../../assets/icons/star-line.svg'

const router = useRouter()
const route = useRoute()

const isLoading = ref(true)
const isProcessing = ref(false)
const pedido = ref(null)

const cartoesCliente = ref([])
const isDropdownCartoesOpen = ref(false)
const selectedCard = ref(null)
const isCancelModalOpen = ref(false)

const isModalTrocaOpen = ref(false)
const isProcessingTroca = ref(false)
const itensTroca = ref([])

const isDevolucaoTotal = ref(false)
const motivoGeral = ref('')

const isSuccessModalTrocaOpen = ref(false)
const idNovoPedidoGerado = ref(null)

const isReviewModalOpen = ref(false)
const isSendingReview = ref(false)
const itemSendoAvaliado = ref(null)
const avaliacaoForm = ref({ produtoId: null, nota: 0, comentario: '' })

onMounted(async () => {
  isLoading.value = true
  try {
    let pedidoId = route.query.id || sessionStorage.getItem('ultimoPedidoId')

    if (!pedidoId) {
      const listResponse = await PedidoClienteController.listMy()
      if (listResponse.success && listResponse.data && listResponse.data.length > 0) {
        pedidoId = listResponse.data[0].id
      }
    }

    if (pedidoId) {
      await carregarPedido(pedidoId)
      await carregarCartoes()
    }
  } catch (error) {
    console.error('Erro ao carregar o pedido de sucesso:', error)
  } finally {
    isLoading.value = false
  }
})

const carregarPedido = async (id) => {
  const response = await PedidoClienteController.getMyById(id)
  if (response.success && response.data) {
    pedido.value = response.data
  }
}

const carregarCartoes = async () => {
  try {
    const res = await CartaoController.list()
    if (res.success && res.data) {
      cartoesCliente.value = res.data
    }
  } catch (error) {
    console.error('Erro ao carregar cartões', error)
  }
}

const isPedidoDerivadoDeTroca = computed(() => {
  if (!pedido.value) return false
  const semPagamentos = !pedido.value.pagamentos || pedido.value.pagamentos.length === 0
  const statusDeTroca = ['EM_TROCA', 'TROCA_AUTORIZADA', 'TROCADO', 'TROCA_RECUSADA'].includes(
    pedido.value.status?.toUpperCase(),
  )
  return semPagamentos && statusDeTroca
})

const podeSolicitarTroca = computed(() => {
  if (!pedido.value || !pedido.value.itens) return false
  const isEntregue = pedido.value.status === 'ENTREGUE'
  const temItensDisponiveis = pedido.value.itens.some(
    (i) => i.quantidade - (i.quantidadeTrocada || 0) > 0,
  )
  return isEntregue && temItensDisponiveis
})

const isAguardandoPagamento = computed(() => {
  const status = pedido.value?.status?.toUpperCase() || ''
  return ['REPROVADO', 'EM_PROCESSAMENTO'].includes(status)
})

const motivoRecusaTroca = computed(() => {
  if (!pedido.value || !pedido.value.historicoStatus)
    return 'Sua solicitação de troca não pôde ser aprovada.'
  const historicoRecusa = pedido.value.historicoStatus.find((h) => h.status === 'TROCA_RECUSADA')
  return historicoRecusa?.observacao || 'Sua solicitação de troca não pôde ser aprovada.'
})

const historicoTrocaAutorizada = computed(() => {
  if (!pedido.value || !pedido.value.historicoStatus)
    return 'Sua solicitação de troca foi autorizada! Estamos aguardando a devolução dos itens para gerar seu cupom.'
  const hist = pedido.value.historicoStatus.find((h) => h.status === 'TROCA_AUTORIZADA')
  const obs = hist?.observacao ? ` Detalhe: ${hist.observacao}` : ''
  return `Sua solicitação de troca foi autorizada! Estamos aguardando a devolução e conferência dos itens devolvidos para gerar o seu cupom.${obs}`
})

const historicoTrocado = computed(() => {
  if (!pedido.value || !pedido.value.historicoStatus)
    return 'Os itens devolvidos foram recebidos e o seu cupom de troca gerado. Verifique sua Carteira Digital.'
  const hist = pedido.value.historicoStatus.find((h) => h.status === 'TROCADO')
  if (hist?.observacao) {
    return `Os itens devolvidos foram recebidos! Acesse a sua Carteira Digital para verificar seu novo cupom gerado. (${hist.observacao})`
  }
  return 'Os itens devolvidos foram recebidos e a troca concluída! Acesse a sua Carteira Digital para verificar o cupom gerado.'
})

const bannerConfig = computed(() => {
  const status = pedido.value?.status?.toUpperCase() || ''

  if (status === 'REPROVADO') {
    return {
      bgClass: 'bg-danger-soft',
      textClass: 'danger',
      icon: iconAlertRed,
      title: 'Pagamento Reprovado',
      description:
        'Houve um problema ao processar seu pagamento. Por favor, tente com outro cartão.',
    }
  }
  if (status === 'EM_PROCESSAMENTO') {
    return {
      bgClass: 'bg-warning-soft',
      textClass: 'warning',
      icon: iconWarningYellow,
      title: 'Aguardando Pagamento',
      description:
        'Estamos a aguardar a confirmação do pagamento. Pode alterar a forma de pagamento se desejar.',
    }
  }
  if (status === 'APROVADO') {
    return {
      bgClass: 'bg-success-soft',
      textClass: 'success',
      icon: iconCheckGreen,
      title: 'Pedido Aprovado!',
      description: 'Oba! Pagamento confirmado. Já estamos a preparar tudo com muito carinho.',
    }
  }
  if (status === 'EM_TRANSITO') {
    return {
      bgClass: 'bg-primary-soft',
      textClass: 'primary-100',
      icon: iconCheckGreen,
      title: 'Pedido a Caminho!',
      description: 'O seu pedido já saiu para entrega.',
    }
  }
  if (status === 'ENTREGUE') {
    return {
      bgClass: 'bg-success-soft',
      textClass: 'success',
      icon: iconCheckGreen,
      title: 'Pedido Entregue!',
      description: 'Eba! O seu pedido foi entregue. Esperamos que você e o seu pet aproveitem.',
    }
  }
  if (status === 'CANCELADO') {
    return {
      bgClass: 'bg-neutral-20',
      textClass: 'neutral-100',
      icon: iconAlertRed,
      title: 'Pedido Cancelado',
      description: 'O pedido foi cancelado e os valores e cupons foram estornados.',
    }
  }
  if (status === 'TROCA_RECUSADA') {
    return {
      bgClass: 'bg-danger-soft',
      textClass: 'danger',
      icon: iconAlertRed,
      title: 'Troca Recusada',
      description: motivoRecusaTroca.value,
    }
  }
  if (status === 'TROCA_AUTORIZADA') {
    return {
      bgClass: 'bg-primary-soft',
      textClass: 'primary-100',
      icon: iconWarningYellow,
      title: 'Troca Autorizada!',
      description: historicoTrocaAutorizada.value,
    }
  }
  if (status === 'TROCADO') {
    return {
      bgClass: 'bg-success-soft',
      textClass: 'success',
      icon: iconCheckGreen,
      title: 'Troca Finalizada com Sucesso!',
      description: historicoTrocado.value,
    }
  }
  if (status === 'EM_TROCA') {
    return {
      bgClass: 'bg-purple-soft',
      textClass: 'purple-100',
      icon: iconWarningYellow,
      title: 'Status da Troca: Em Análise',
      description:
        'Recebemos a sua solicitação de troca e nossa equipe já está analisando o seu pedido.',
    }
  }

  return {
    bgClass: 'bg-success-soft',
    textClass: 'success',
    icon: iconCheckGreen,
    title: 'Pedido realizado com sucesso!',
    description: 'Obrigado pela sua compra. Já estamos a preparar tudo para o seu envio.',
  }
})

const obterIdPedidoTroca = (item) => {
  if (item.itensTrocados && item.itensTrocados.length > 0) {
    return (
      item.itensTrocados[0].solicitacao?.pedidoId ||
      item.itensTrocados[0].solicitacaoTroca?.pedidoId
    )
  }
  return null
}

const navegarParaPedido = async (id) => {
  await carregarPedido(id)
  window.scrollTo(0, 0)
}

const abrirModalAvaliacao = (item) => {
  itemSendoAvaliado.value = { nome: obterNomeProduto(item) }
  const produtoRaizId = item.variacao?.produto?.id || item.produto?.id || item.produtoId
  avaliacaoForm.value = { produtoId: produtoRaizId, nota: 0, comentario: '' }
  isReviewModalOpen.value = true
}

const fecharModalAvaliacao = () => {
  isReviewModalOpen.value = false
  itemSendoAvaliado.value = null
  avaliacaoForm.value = { produtoId: null, nota: 0, comentario: '' }
}

const enviarAvaliacao = async () => {
  if (avaliacaoForm.value.nota === 0) {
    alert('Por favor, selecione as estrelas para sua avaliação.')
    return
  }
  isSendingReview.value = true
  try {
    const res = await AvaliacaoController.avaliar(
      avaliacaoForm.value.produtoId,
      pedido.value.id,
      avaliacaoForm.value.nota,
      avaliacaoForm.value.comentario,
    )
    if (res.success) {
      alert('Sua avaliação foi enviada com sucesso! Muito obrigado.')
      fecharModalAvaliacao()
    } else {
      alert(res.message || 'Houve um erro ao registrar sua avaliação.')
    }
  } catch (err) {
    console.error(err)
    alert('Falha na comunicação ao enviar a avaliação.')
  } finally {
    isSendingReview.value = false
  }
}

const ativarDevolucaoTotal = () => {
  isDevolucaoTotal.value = true
  itensTroca.value.forEach((it) => {
    it.selected = true
    it.quantidade = it.maxQuantidade
  })
}

const cancelarDevolucaoTotal = () => {
  isDevolucaoTotal.value = false
  itensTroca.value.forEach((it) => {
    it.selected = false
    it.quantidade = 1
  })
}

const abrirModalTroca = () => {
  if (!pedido.value || !pedido.value.itens) return

  isDevolucaoTotal.value = false
  motivoGeral.value = ''

  itensTroca.value = pedido.value.itens
    .map((item) => {
      const disponivel = item.quantidade - (item.quantidadeTrocada || 0)
      return {
        pedidoItemId: item.id,
        nome: obterNomeProduto(item),
        imagem: obterImagemItem(item),
        quantidadeTotalOriginal: item.quantidade,
        maxQuantidade: disponivel,
        selected: false,
        quantidade: 1,
        motivo: '',
      }
    })
    .filter((item) => item.maxQuantidade > 0)

  isModalTrocaOpen.value = true
}

const fecharModalTroca = () => {
  isModalTrocaOpen.value = false
}

const fecharModalSucessoTroca = () => {
  isSuccessModalTrocaOpen.value = false
  idNovoPedidoGerado.value = null
}

const enviarSolicitacaoTroca = async () => {
  const itensSelecionados = itensTroca.value.filter((i) => i.selected)

  if (itensSelecionados.length === 0) {
    alert('Por favor, selecione pelo menos um item para trocar ou devolver.')
    return
  }

  if (isDevolucaoTotal.value) {
    if (!motivoGeral.value.trim() || motivoGeral.value.trim().length < 5) {
      alert('Por favor, informe detalhadamente o motivo da devolução (mínimo de 5 caracteres).')
      return
    }
    itensSelecionados.forEach((i) => {
      i.motivo = motivoGeral.value.trim()
    })
  } else {
    for (const item of itensSelecionados) {
      if (item.quantidade < 1 || item.quantidade > item.maxQuantidade) {
        alert(`Quantidade inválida informada para o item: ${item.nome}`)
        return
      }
      if (!item.motivo.trim() || item.motivo.trim().length < 5) {
        alert(
          `Por favor, informe detalhadamente o motivo para o item: ${item.nome} (mínimo 5 caracteres)`,
        )
        return
      }
    }
  }

  isProcessingTroca.value = true
  const payload = {
    pedidoId: pedido.value.id,
    itens: itensSelecionados.map((i) => ({
      pedidoItemId: i.pedidoItemId,
      quantidade: i.quantidade,
      motivo: i.motivo,
    })),
  }

  const res = await TrocaClienteController.solicitar(payload)
  isProcessingTroca.value = false

  if (res.success) {
    idNovoPedidoGerado.value = res.data?.novoPedidoId || res.novoPedidoId || null
    isModalTrocaOpen.value = false
    isSuccessModalTrocaOpen.value = true
    await carregarPedido(pedido.value.id)
  } else {
    alert(res.message || 'Ocorreu um erro ao processar sua solicitação de troca.')
  }
}

const voltarParaPedidos = () => router.push('/cliente/meus-pedidos')

const selecionarCartao = (cartao) => {
  selectedCard.value = cartao
  isDropdownCartoesOpen.value = false
}
const irParaAdicionarCartao = () => router.push('/cliente/perfil/cartoes')
const abrirModalCancelamento = () => {
  isCancelModalOpen.value = true
}

const efetivarCancelamento = async () => {
  isProcessing.value = true
  try {
    const response = await PedidoClienteController.cancelar(pedido.value.id)
    if (response.success) {
      alert(response.message || 'Pedido cancelado com sucesso!')
      await carregarPedido(pedido.value.id)
      isCancelModalOpen.value = false
    } else {
      alert(response.message || 'Erro ao cancelar o pedido.')
    }
  } catch (error) {
    console.error(error)
  } finally {
    isProcessing.value = false
  }
}

const handlePagarNovamente = () => {
  if (!selectedCard.value) return
  isProcessing.value = true
  setTimeout(() => {
    alert('Pagamento processado com sucesso!')
    pedido.value.status = 'APROVADO'
    isProcessing.value = false
  }, 1500)
}

const subtotalItens = computed(() => {
  if (!pedido.value || !pedido.value.itens) return 0
  return pedido.value.itens.reduce((acc, item) => {
    return acc + Number(item.quantidade) * Number(item.precoUnitario)
  }, 0)
})

const descontosTotais = computed(() => {
  if (!pedido.value || !pedido.value.pagamentos) return 0
  return pedido.value.pagamentos
    .filter((p) => p.metodo === 'CUPOM_PROMOCIONAL' || p.metodo === 'CUPOM_TROCA')
    .reduce((acc, p) => acc + Number(p.valor), 0)
})

const valorTotalPago = computed(() => {
  if (!pedido.value || !pedido.value.pagamentos) return 0
  return pedido.value.pagamentos
    .filter((p) => p.metodo === 'CARTAO_CREDITO')
    .reduce((acc, p) => acc + Number(p.valor), 0)
})

const infoCupomGerado = computed(() => {
  if (!pedido.value || !pedido.value.historicoStatus) return null
  const logCupom = pedido.value.historicoStatus.find(
    (h) => h.status === 'TROCADO' && h.observacao && h.observacao.includes('Código:'),
  )

  if (logCupom) {
    const matchCodigo = logCupom.observacao.match(/Código:\s*(TRC-[^\s]+)/)
    const matchValor = logCupom.observacao.match(/Cupom no valor de\s*(R\$\s*[\d,.]+)/)
    return {
      codigo: matchCodigo ? matchCodigo[1] : '',
      valor: matchValor ? matchValor[1] : '',
    }
  }
  return null
})

const obterNomeProduto = (item) => {
  return item.variacao?.produto?.nome || item.produto?.nome || item.nome || 'Produto Indisponível'
}

const obterImagemItem = (item) => {
  const urlImagem = item.variacao?.produto?.urlImagem || item.produto?.urlImagem
  if (urlImagem && assetsHelper) return assetsHelper.getProdutoImage(urlImagem)
  return '../../assets/img/products/product-placeholder.png'
}

const isCupomDesconto = (metodo) => {
  return metodo === 'CUPOM_PROMOCIONAL' || metodo === 'CUPOM_TROCA'
}

const formatarNomePagamento = (pagamento) => {
  if (!pagamento) return ''
  const metodo = pagamento.metodo || ''
  if (metodo === 'CARTAO_CREDITO' || pagamento.cartao) {
    const bandeira = pagamento.cartao?.bandeira?.nome || 'Cartão'
    const final = pagamento.cartao?.ultimos4 || '****'
    return `${bandeira} **** ${final}`
  }
  if (metodo === 'CUPOM_TROCA') {
    const codigo = pagamento.cupomTroca?.codigo ? ` (${pagamento.cupomTroca.codigo})` : ''
    return `Cupom de Troca${codigo}`
  }
  if (metodo === 'CUPOM_PROMOCIONAL') {
    const codigo = pagamento.cupomPromocional?.codigo
      ? ` (${pagamento.cupomPromocional.codigo})`
      : ''
    return `Cupom Promocional${codigo}`
  }
  return metodo.replace('_', ' ')
}

const formatarPreco = (valor) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor || 0)

const formatarData = (dataStr) => {
  if (!dataStr) return '...'
  const data = new Date(dataStr)
  return isNaN(data.getTime()) ? '...' : data.toLocaleDateString('pt-BR')
}

const formatarStatus = (status) => {
  if (!status) return 'Em Processamento'
  return status
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/\b\w/g, (letra) => letra.toUpperCase())
}

const mascaraCep = (cep) => {
  if (!cep) return ''
  return cep.replace(/^(\d{5})(\d{3})$/, '$1-$2')
}
</script>

<style scoped>
.badge-container {
  display: inline-flex;
}
.badge-custom {
  font-size: 11px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 4px;
  display: inline-block;
  line-height: 1;
}
.badge-purple-fill {
  background-color: #f3e8ff;
  color: #7e22ce;
  border: 1px solid #d8b4fe;
}
.badge-purple-outline {
  background-color: transparent;
  color: #9333ea;
  border: 1px dashed #c084fc;
}
.disabled-checkbox {
  opacity: 0.6;
  cursor: not-allowed !important;
}
.modal__icon--warning {
  width: 56px;
  height: 56px;
  background-color: var(--warning-soft);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal__icon--success {
  width: 56px;
  height: 56px;
  background-color: var(--success-soft);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.success-page-wrapper {
  max-width: 1000px;
  margin: 0 auto;
  padding: 60px 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  box-sizing: border-box;
}
.success-banner {
  border-radius: 12px;
  padding: 18px 24px;
  display: flex;
  flex-direction: column;
  text-align: center;
  box-sizing: border-box;
}
.bg-danger-soft {
  background-color: #fee2e2;
  border: 1px solid #fca5a5;
}
.bg-warning-soft {
  background-color: #fef9c3;
  border: 1px solid #fde047;
}
.bg-success-soft {
  background-color: #dcfce7;
  border: 1px solid #86efac;
}
.bg-primary-soft {
  background-color: #e0f2fe;
  border: 1px solid #7dd3fc;
}
.bg-purple-soft {
  background-color: #f3e8ff;
  border: 1px solid #d8b4fe;
}
.bg-neutral-20 {
  background-color: var(--neutral-20);
  border: 1px solid var(--neutral-40);
}
.danger {
  color: var(--danger);
}
.warning {
  color: var(--warning);
}
.success {
  color: var(--success);
}
.primary-100 {
  color: var(--primary-100);
}
.purple-100 {
  color: #9333ea;
}
.neutral-100 {
  color: var(--neutral-100);
}
.payment-retry-section {
  width: 100%;
}
.retry-card {
  border: 1px dashed var(--danger);
  background-color: var(--white);
  border-radius: 16px;
  padding: 32px;
}
.retry-actions {
  display: flex;
  gap: 16px;
  margin-top: 24px;
}
.dropdown {
  position: relative;
  width: 100%;
}
.dropdown__header {
  height: 48px;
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
.add-new-link {
  color: var(--primary-100);
  font-weight: 600;
  border-top: 1px solid var(--neutral-20);
}
.order-details-card {
  border: 1px solid var(--neutral-20);
  border-radius: 16px;
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-sizing: border-box;
  background: var(--white);
}
.order-header {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.hr-divider {
  border: none;
  height: 1px;
  background-color: var(--neutral-20);
  width: 100%;
  margin: 12px 0;
}
.exchange-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #f0f9ff;
  border: 1px dashed var(--primary-100);
  border-radius: 12px;
  padding: 20px 24px;
  gap: 16px;
}
.exchange-text {
  flex: 1;
}
.order-info-grid {
  display: grid;
  grid-template-columns: 1fr 1px 1fr;
  column-gap: 32px;
  align-items: start;
  width: 100%;
  box-sizing: border-box;
}
.info-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.vertical-divider {
  width: 1px;
  background-color: var(--neutral-20);
  align-self: stretch;
}
.payment-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  box-sizing: border-box;
}
.payment-list li {
  width: 100%;
  display: flex;
  justify-content: space-between;
  gap: 16px;
}
.payment-list .val {
  white-space: nowrap;
}
.items-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 8px;
}
.purchased-item-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  box-sizing: border-box;
  align-items: stretch;
}
.purchased-item {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  box-sizing: border-box;
}
.item-thumb {
  width: 80px;
  height: 80px;
  object-fit: contain;
  flex: 0 0 80px;
  background-color: var(--white-gray);
  border-radius: 8px;
}
.item-value {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-width: 0;
  width: 100%;
  box-sizing: border-box;
}
.item-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.item-info p:first-child {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}
.price {
  white-space: nowrap;
  flex: 0 0 auto;
}
.final-summary-box {
  background-color: var(--white-gray);
  border-radius: 12px;
  padding: 24px;
  width: 440px;
  box-sizing: border-box;
  align-self: flex-end;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
.summary-row.total {
  margin-top: 8px;
  padding-top: 16px;
  border-top: 1px solid var(--neutral-40);
}
.troco-gerado {
  margin-top: 12px;
  padding-top: 16px;
  border-top: 1px dashed var(--success);
  align-items: flex-start;
}
.troco-text-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-width: 70%;
}
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s ease;
}
.modal-overlay--open {
  opacity: 1;
  pointer-events: auto;
}
.modal-box {
  background-color: var(--white);
  border-radius: 24px;
  padding: 32px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 24px;
  width: 480px;
  max-width: 90%;
}
.modal-box--large {
  width: 680px;
  max-height: 90vh;
  overflow-y: auto;
  align-items: flex-start;
  text-align: left;
}
.modal__title {
  margin: 0;
  line-height: 1.2;
}
.modal__description {
  margin: 0;
  line-height: 1.5;
  color: var(--neutral-80);
}
.modal__footer {
  display: flex;
  flex-direction: row;
  gap: 16px;
  width: 100%;
  margin-top: 8px;
}
.modal__footer .btn {
  flex: 1;
}
.modal__header-custom {
  border-bottom: 1px solid var(--neutral-20);
  padding-bottom: 16px;
  margin-bottom: 16px;
  width: 100%;
  text-align: center;
}
.modal__content-custom {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.troca-item-card {
  border: 1px solid var(--neutral-20);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.troca-item-header {
  display: flex;
  align-items: center;
  gap: 16px;
}
.item-thumb-sm {
  width: 48px;
  height: 48px;
  object-fit: contain;
  background-color: var(--white-gray);
  border-radius: 6px;
}
.troca-item-body {
  padding-top: 12px;
  border-top: 1px dashed var(--neutral-20);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.modal-container-evaluation {
  width: 470px;
  background-color: var(--white);
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  box-sizing: border-box;
}
.evaluation-row {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
}
.stars-selection {
  display: flex;
  gap: 4px;
}
.icon-24 {
  width: 24px;
  height: 24px;
}
.input-container--scroll {
  width: 100%;
  height: 120px;
}
.input--textarea {
  width: 100%;
  height: 100%;
  padding: 12px;
  border: 1px solid var(--neutral-20);
  border-radius: 8px;
  resize: none;
  box-sizing: border-box;
  font-family: inherit;
}
.modal-actions-row {
  width: 100%;
  display: flex;
  align-items: flex-end;
  gap: 16px;
  margin-top: auto;
}
.modal-actions-row .btn {
  flex: 1;
}
.checkbox-container {
  display: block;
  position: relative;
  padding-left: 28px;
  cursor: pointer;
  user-select: none;
}
.checkbox-container input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
}
.checkmark {
  position: absolute;
  top: 0;
  left: 0;
  height: 20px;
  width: 20px;
  background-color: #fff;
  border: 1px solid var(--neutral-40);
  border-radius: 4px;
}
.checkbox-container input:checked ~ .checkmark {
  background-color: var(--primary-100);
  border-color: var(--primary-100);
}
.checkmark:after {
  content: '';
  position: absolute;
  display: none;
}
.checkbox-container input:checked ~ .checkmark:after {
  display: block;
}
.checkbox-container .checkmark:after {
  left: 6px;
  top: 2px;
  width: 5px;
  height: 10px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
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
.mb-2 {
  margin-bottom: 8px;
}
.mb-4 {
  margin-bottom: 16px;
}
@media (max-width: 768px) {
  .order-info-grid {
    grid-template-columns: 1fr;
    row-gap: 24px;
  }
  .vertical-divider {
    display: none;
  }
  .final-summary-box {
    width: 100%;
  }
  .retry-actions {
    flex-direction: column;
  }
  .btn-auto {
    width: 100% !important;
  }
  .exchange-banner {
    flex-direction: column;
    text-align: center;
  }
  .modal-actions-row {
    flex-direction: column;
  }
  .exchange-action-wrapper {
    flex: 0 0 auto;
    width: max-content;
  }
  @media (max-width: 768px) {
    .exchange-action-wrapper {
      width: 100%;
    }
  }
}
</style>
