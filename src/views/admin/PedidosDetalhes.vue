<template>
  <div class="admin-container">
    <div class="back-link-wrapper">
      <button type="button" class="btn-voltar" @click="voltarParaLista">
        <img
          src="/src/assets/icons/arrow-left-secondary.svg"
          alt="Voltar"
          style="width: 16px; height: 16px; margin-right: 4px"
        />
        Voltar
      </button>
    </div>

    <div v-if="loading" class="loading-state text-center py-5">
      <p class="neutral-80 fw-regular size-16">Carregando detalhes do pedido...</p>
    </div>

    <div v-else-if="pedido" class="details-layout">
      <header class="admin-header">
        <div class="header-info">
          <h1 class="fw-semibold size-24 primary-100">Detalhes do pedido</h1>
          <p class="fw-regular size-14 neutral-80 mt-1">
            <span class="fw-semibold neutral-100">#{{ pedido.codigo || pedido.id }}</span> -
            Cliente: {{ pedido.cliente?.nome || 'Não informado' }}
          </p>
        </div>

        <div class="header-stats">
          <div class="stat-box">
            <span class="size-12 neutral-60 fw-medium uppercase">Valor Total</span>
            <span class="size-20 success fw-bold">{{
              formatarMoeda(pedido.valorTotal || pedido.total)
            }}</span>
          </div>
          <div class="stat-box">
            <span class="size-12 neutral-60 fw-medium uppercase">Status Atual</span>
            <span :class="['size-16 fw-bold mt-1', getStatusColorClass(pedido.status)]">
              {{ formatarStatusExibicao(pedido.status) }}
            </span>
          </div>
        </div>
      </header>

      <div class="tabs-wrapper mt-4">
        <button
          class="tab-btn"
          :class="{ 'tab-btn--active': activeTab === 'detalhes' }"
          @click="activeTab = 'detalhes'"
        >
          Dados do Pedido
        </button>
        <button
          class="tab-btn"
          :class="{ 'tab-btn--active': activeTab === 'historico' }"
          @click="activeTab = 'historico'"
        >
          Histórico de Movimentações
        </button>
      </div>

      <div v-show="activeTab === 'detalhes'">
        <section class="card-actions-wrapper mt-4" v-if="temAcoesDisponiveis">
          <button
            v-if="podeDespachar(pedido.status)"
            type="button"
            class="btn btn--lg btn--primary btn-action"
            @click="atualizarStatusPedido('EM_TRANSITO', 'Pedido despachado para entrega.')"
          >
            Despachar pedido
          </button>

          <button
            v-if="podeConfirmarEntrega(pedido.status)"
            type="button"
            class="btn btn--lg btn--success btn-action"
            @click="abrirModalConfirmacaoEntrega"
          >
            Indicar entrega
          </button>

          <template v-if="podeAvaliarTroca(pedido.status)">
            <button
              type="button"
              class="btn btn--lg btn--danger btn-action"
              @click="abrirModalRejeitarTroca"
            >
              Rejeitar troca
            </button>
            <button
              type="button"
              class="btn btn--lg btn--success btn-action"
              @click="
                atualizarStatusPedido('TROCA_AUTORIZADA', 'Troca autorizada pelo administrador.')
              "
            >
              Aceitar troca
            </button>
          </template>

          <button
            v-if="podeConcluirTroca(pedido.status)"
            type="button"
            class="btn btn--lg btn--primary btn-action"
            @click="abrirModalConcluirTroca"
          >
            Confirmar troca final
          </button>
        </section>

        <section
          v-if="
            solicitacaoTrocaAtual &&
            ['EM_TROCA', 'TROCA_RECUSADA', 'TROCA_AUTORIZADA', 'TROCADO'].includes(pedido.status)
          "
          class="exchange-request-card mt-4"
          :class="getCorFundoCardTroca(pedido.status)"
        >
          <div
            class="exchange-header"
            :style="{ borderBottomColor: getCorBordaCardTroca(pedido.status) }"
          >
            <h2 class="fw-semibold size-18" :class="getCorTextoTituloTroca(pedido.status)">
              {{ getTituloCardTroca(pedido.status) }}
            </h2>
            <span class="size-14 neutral-80"
              >Solicitado em: {{ formatarDataCurta(solicitacaoTrocaAtual.dataSolicitacao) }}</span
            >
          </div>

          <div v-if="['EM_TROCA', 'TROCA_AUTORIZADA'].includes(pedido.status)">
            <p class="size-14 neutral-80 mt-2">
              O cliente registrou os seguintes motivos para a devolução dos itens:
            </p>
            <div class="exchange-body mt-3">
              <div
                v-for="itemTroca in solicitacaoTrocaAtual.itensParaTroca"
                :key="itemTroca.id"
                class="exchange-item mb-3"
              >
                <p class="fw-medium size-14 neutral-100 mb-1">
                  <span class="primary-100">&bull;</span>
                  {{ obterNomeProdutoDeTroca(itemTroca.pedidoItemId) }} (Qtd:
                  {{ itemTroca.quantidade }})
                </p>
                <div class="motivo-box" style="border-left-color: var(--danger)">
                  <span class="fw-semibold size-12 danger uppercase"
                    >Motivo relatado pelo cliente:</span
                  >
                  <p class="size-14 neutral-80 mt-1 mb-0">"{{ itemTroca.motivo }}"</p>
                </div>
              </div>
            </div>
          </div>

          <div v-else-if="pedido.status === 'TROCA_RECUSADA'">
            <p class="size-14 neutral-80 mt-2">
              A solicitação de troca foi recusada pelo administrador.
            </p>
            <div
              class="motivo-box mt-3"
              style="border-left-color: var(--danger); background-color: var(--white)"
            >
              <span class="fw-semibold size-12 danger uppercase">Motivo da recusa (Admin):</span>
              <p class="size-14 neutral-80 mt-1 mb-0">{{ motivoRecusaTrocaAdmin }}</p>
            </div>
          </div>

          <div v-else-if="pedido.status === 'TROCADO'">
            <p class="size-14 neutral-80 mt-2">
              A troca foi concluída. Verifique abaixo o destino final dos itens devolvidos:
            </p>
            <div class="exchange-body mt-3">
              <div
                v-for="itemTroca in solicitacaoTrocaAtual.itensParaTroca"
                :key="itemTroca.id"
                class="exchange-item mb-3"
              >
                <p class="fw-medium size-14 neutral-100 mb-1">
                  <span class="success">&bull;</span>
                  {{ obterNomeProdutoDeTroca(itemTroca.pedidoItemId) }} (Qtd:
                  {{ itemTroca.quantidade }})
                </p>
                <div
                  class="motivo-box"
                  :style="{
                    borderLeftColor: itemTroca.voltouAoEstoque
                      ? 'var(--success)'
                      : 'var(--neutral-60)',
                  }"
                >
                  <span
                    class="fw-semibold size-12 uppercase"
                    :class="itemTroca.voltouAoEstoque ? 'success' : 'neutral-60'"
                  >
                    Destino do Item:
                  </span>
                  <p class="size-14 neutral-80 mt-1 mb-0">
                    {{
                      itemTroca.voltouAoEstoque
                        ? 'Os itens retornaram ao saldo de estoque disponível.'
                        : 'Os itens não retornaram ao estoque (descarte/avaria).'
                    }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="details-card mt-4">
          <div class="client-info-block">
            <h3 class="fw-semibold size-18 neutral-100 border-bottom pb-2 mb-3">
              Dados da Entrega
            </h3>
            <p class="fw-medium size-16 neutral-100">{{ pedido.cliente?.nome || '-' }}</p>
            <p class="fw-regular size-14 neutral-80 mt-1" v-if="pedido.enderecoEntrega">
              {{ pedido.enderecoEntrega.tipoLogradouro || '' }}
              {{ pedido.enderecoEntrega.logradouro }}, {{ pedido.enderecoEntrega.numero }}
              <span v-if="pedido.enderecoEntrega.bairro"
                >, {{ pedido.enderecoEntrega.bairro }}</span
              >
            </p>
            <p class="fw-regular size-14 neutral-80 mt-1" v-if="pedido.enderecoEntrega">
              {{ pedido.enderecoEntrega.cidade?.nome || '-' }} -
              {{ pedido.enderecoEntrega.cep || '-' }}
            </p>
          </div>
        </section>

        <section class="details-card mt-4">
          <h2 class="fw-semibold size-18 neutral-100 border-bottom pb-2">Itens do pedido</h2>
          <div class="items-grid mt-3">
            <div v-for="item in pedido.itens" :key="item.id" class="item-spec-box">
              <p class="fw-semibold size-14 neutral-100">
                Código: <span class="fw-regular text-muted">{{ obterCodigoProduto(item) }}</span>
              </p>
              <p class="fw-semibold size-14 neutral-100 mt-1">
                Nome: <span class="fw-regular text-muted">{{ obterNomeProduto(item) }}</span>
              </p>
              <p class="fw-semibold size-14 neutral-100 mt-1">
                Valor (U):
                <span class="fw-regular text-muted">{{
                  formatarMoeda(item.precoUnitario || item.valorUnitario)
                }}</span>
              </p>
              <p class="fw-semibold size-14 neutral-100 mt-1">
                Quantidade: <span class="fw-regular text-muted">{{ item.quantidade }} un.</span>
              </p>
            </div>
          </div>
        </section>

        <section class="details-card mt-4 mb-4">
          <h2 class="fw-semibold size-18 neutral-100 border-bottom pb-2">Resumo Financeiro</h2>
          <div class="values-triple-grid mt-3">
            <div class="value-column">
              <h3 class="fw-semibold size-14 neutral-100 mb-2">Adicionais</h3>
              <ul class="values-list fw-regular size-14">
                <li class="danger">Frete: {{ formatarMoeda(pedido.valorFrete) }}</li>

                <li class="success" v-if="totalDescontosAplicados > 0">
                  Cupons (Descontos): -{{ formatarMoeda(totalDescontosAplicados) }}
                </li>
              </ul>
            </div>

            <div class="value-column border-left-desktop">
              <h3 class="fw-semibold size-14 neutral-100 mb-2">Métodos de Pagamento</h3>
              <ul class="values-list fw-regular size-14 neutral-80">
                <li v-for="pgto in pedido.pagamentos" :key="pgto.id" class="payment-row-item">
                  <span>{{ formatarNomePagamento(pgto) }}</span>

                  <span class="fw-medium" :class="{ success: isCupomDesconto(pgto.metodo) }">
                    {{ formatarMoeda(pgto.valor) }}
                  </span>
                </li>
                <li
                  v-if="!pedido.pagamentos || pedido.pagamentos.length === 0"
                  class="payment-row-item"
                >
                  <span>Nenhum pagamento registrado.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </div>

      <div v-show="activeTab === 'historico'">
        <section class="tab-content mt-4 mb-4">
          <div
            v-if="!pedido.historicoStatus || pedido.historicoStatus.length === 0"
            class="text-center py-5 neutral-80 size-14 table-container"
          >
            Nenhuma movimentação registrada.
          </div>
          <div v-else class="timeline-container table-container">
            <div
              v-for="(hist, index) in historicoOrdenado"
              :key="hist.id || index"
              class="timeline-item"
            >
              <div class="timeline-datetime">
                <span class="fw-semibold size-14 neutral-100">{{
                  formatarDataCurta(hist.dataAlteracao)
                }}</span>
                <span class="fw-regular size-12 neutral-60"
                  >às {{ formatarHora(hist.dataAlteracao) }}</span
                >
              </div>

              <div class="timeline-divider">
                <div class="timeline-dot" :class="getBadgeClassForTimeline(hist.status)"></div>
                <div class="timeline-line" v-if="index !== historicoOrdenado.length - 1"></div>
              </div>

              <div class="timeline-content">
                <div class="timeline-header">
                  <span
                    class="badge-tipo size-12 fw-bold"
                    :class="getBadgeClassForTimeline(hist.status)"
                  >
                    {{ formatarStatusExibicao(hist.status) }}
                  </span>
                </div>
                <p class="size-14 neutral-80 mt-1">
                  {{ hist.observacao || 'Status atualizado automaticamente.' }}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>

    <div v-else class="text-center py-5 neutral-80 size-16">Pedido não encontrado.</div>

    <div
      class="modal-overlay"
      :class="{ 'modal-overlay--open': modais.entrega }"
      @click.self="modais.entrega = false"
    >
      <div class="modal-box confirmation-popup-box">
        <div class="modal-warning-icon"><span class="info-exclamation-mark">!</span></div>
        <h2 class="modal__title mt-2">Indicar entrega</h2>
        <p class="modal__description neutral-80 size-14 text-center mt-1">
          Você realmente deseja confirmar a entrega do pedido ao cliente?
        </p>
        <div class="modal__footer popup-actions-row mt-4">
          <button
            type="button"
            class="btn btn--lg btn--white-primary border-primary popup-btn"
            @click="modais.entrega = false"
            :disabled="loadingAcao"
          >
            Não
          </button>
          <button
            type="button"
            class="btn btn--lg btn--primary popup-btn btn-yellow-action"
            @click="confirmarEntregaApi"
            :disabled="loadingAcao"
          >
            Sim, confirmar
          </button>
        </div>
      </div>
    </div>

    <div
      class="modal-overlay"
      :class="{ 'modal-overlay--open': modais.rejeitarTroca }"
      @click.self="modais.rejeitarTroca = false"
    >
      <div class="modal-box confirmation-popup-box" style="width: 400px">
        <div class="modal__icon modal__icon--danger">
          <img
            src="/src/assets/icons/modal-alert.svg"
            alt="Atenção"
            onerror="this.style.display = 'none'"
          />
        </div>
        <h2 class="modal__title mt-2">Rejeitar Troca</h2>
        <p class="modal__description neutral-80 size-14 text-center mt-1 mb-3">
          Por favor, informe o motivo da recusa. Ele ficará salvo no histórico do pedido.
        </p>
        <textarea
          v-model="motivoRejeicao"
          class="input input--textarea w-100"
          placeholder="Motivo da recusa..."
        ></textarea>
        <div class="modal__footer popup-actions-row mt-4">
          <button
            type="button"
            class="btn btn--lg btn--white-primary border-primary popup-btn"
            @click="modais.rejeitarTroca = false"
            :disabled="loadingAcao"
          >
            Cancelar
          </button>
          <button
            type="button"
            class="btn btn--lg btn--danger popup-btn"
            @click="rejeitarTrocaApi"
            :disabled="loadingAcao || !motivoRejeicao.trim()"
          >
            Rejeitar
          </button>
        </div>
      </div>
    </div>

    <div
      class="modal-overlay"
      :class="{ 'modal-overlay--open': modais.concluirTroca }"
      @click.self="modais.concluirTroca = false"
    >
      <div class="modal-box" style="width: 500px; max-width: 95vw">
        <h2 class="fw-semibold size-20 neutral-100 border-bottom pb-2 w-100 text-center">
          Confirmar Troca Final
        </h2>
        <p class="size-14 neutral-80 text-center mb-3">
          Selecione quais itens desta troca deverão retornar ao saldo de estoque disponível.
        </p>

        <div class="w-100" style="max-height: 300px; overflow-y: auto">
          <div
            v-for="item in itensProcessamentoTroca"
            :key="item.itemTrocaId"
            class="troca-item-row"
          >
            <div style="flex: 1; text-align: left">
              <p class="fw-medium size-14 neutral-100">{{ item.nomeProduto }}</p>
              <p class="size-12 neutral-60">Qtd: {{ item.quantidade }}</p>
            </div>
            <div class="switch-wrapper">
              <span
                class="size-12 fw-medium"
                :class="item.voltarAoEstoque ? 'success' : 'neutral-60'"
              >
                {{ item.voltarAoEstoque ? 'Volta p/ Estoque' : 'Descarte' }}
              </span>
              <label class="switch-container">
                <input type="checkbox" class="switch-input" v-model="item.voltarAoEstoque" />
                <span class="switch-track"></span>
              </label>
            </div>
          </div>
        </div>

        <div class="modal__footer w-100 mt-4">
          <button
            type="button"
            class="btn btn--lg btn--white-primary border-primary"
            @click="modais.concluirTroca = false"
            :disabled="loadingAcao"
          >
            Cancelar
          </button>
          <button
            type="button"
            class="btn btn--lg btn--primary"
            @click="concluirTrocaApi"
            :disabled="loadingAcao"
          >
            Finalizar Troca
          </button>
        </div>
      </div>
    </div>

    <div class="modal-overlay" :class="{ 'modal-overlay--open': modais.sucesso }">
      <div class="modal-box">
        <div class="modal__icon modal__icon--success">
          <img
            src="/src/assets/icons/modal-success.svg"
            alt="Sucesso"
            onerror="this.style.display = 'none'"
          />
        </div>
        <h2 class="modal__title">Ação realizada!</h2>
        <p class="modal__description">O status do pedido foi atualizado com sucesso.</p>
        <footer class="modal__footer w-100 mt-3">
          <button type="button" class="btn btn--lg btn--success" @click="modais.sucesso = false">
            OK
          </button>
        </footer>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { PedidoAdminController } from '@/controllers/admin/pedido-admin.controller.ts'
import { TrocaAdminController } from '@/controllers/admin/troca-admin.controller.ts'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const loadingAcao = ref(false)
const pedido = ref<any>(null)
const activeTab = ref<'detalhes' | 'historico'>('detalhes')

const modais = reactive({
  entrega: false,
  rejeitarTroca: false,
  concluirTroca: false,
  sucesso: false,
})

const motivoRejeicao = ref('')

const itensProcessamentoTroca = ref<
  Array<{ itemTrocaId: number; nomeProduto: string; quantidade: number; voltarAoEstoque: boolean }>
>([])
const trocaAtivaId = ref<number | null>(null)

onMounted(() => {
  carregarDadosPedido()
})

const carregarDadosPedido = async () => {
  const idParam = route.params.id
  const idPedido = Array.isArray(idParam) ? idParam[0] : idParam

  if (!idPedido) {
    voltarParaLista()
    return
  }

  loading.value = true
  const result = await PedidoAdminController.getById(idPedido)
  if (result.success && result.data) {
    pedido.value = result.data
  } else {
    alert(result.message || 'Erro ao coletar dados do pedido.')
    voltarParaLista()
  }
  loading.value = false
}

const solicitacaoTrocaAtual = computed(() => {
  if (!pedido.value?.solicitacoesTroca || pedido.value.solicitacoesTroca.length === 0) return null
  return pedido.value.solicitacoesTroca[pedido.value.solicitacoesTroca.length - 1]
})

const obterNomeProdutoDeTroca = (pedidoItemId: number) => {
  if (!pedido.value?.itens) return 'Item Desconhecido'
  const itemEncontrado = pedido.value.itens.find((i: any) => i.id === pedidoItemId)
  return itemEncontrado ? obterNomeProduto(itemEncontrado) : 'Item Desconhecido'
}

const motivoRecusaTrocaAdmin = computed(() => {
  if (!pedido.value?.historicoStatus) return 'Motivo não informado.'
  const historicoRecusa = pedido.value.historicoStatus.find(
    (h: any) => h.status === 'TROCA_RECUSADA',
  )
  return historicoRecusa?.observacao || 'Motivo não informado.'
})

const getTituloCardTroca = (status: string) => {
  if (status === 'TROCA_RECUSADA') return '❌ Troca Recusada'
  if (status === 'TROCADO') return '✅ Troca Finalizada'
  return '⚠️ Solicitação de Troca em Análise'
}

const getCorTextoTituloTroca = (status: string) => {
  if (status === 'TROCA_RECUSADA') return 'danger'
  if (status === 'TROCADO') return 'success'
  return 'warning'
}

const getCorFundoCardTroca = (status: string) => {
  if (status === 'TROCA_RECUSADA') return 'bg-danger-soft-custom'
  if (status === 'TROCADO') return 'bg-success-soft-custom'
  return 'bg-warning-soft-custom'
}

const getCorBordaCardTroca = (status: string) => {
  if (status === 'TROCA_RECUSADA') return '#fca5a5'
  if (status === 'TROCADO') return '#86efac'
  return '#fcd34d'
}

const podeDespachar = (status: string) => status?.toUpperCase() === 'APROVADO'
const podeConfirmarEntrega = (status: string) => status?.toUpperCase() === 'EM_TRANSITO'
const podeAvaliarTroca = (status: string) => status?.toUpperCase() === 'EM_TROCA'
const podeConcluirTroca = (status: string) => status?.toUpperCase() === 'TROCA_AUTORIZADA'

const temAcoesDisponiveis = computed(() => {
  if (!pedido.value) return false
  const s = pedido.value.status
  return podeDespachar(s) || podeConfirmarEntrega(s) || podeAvaliarTroca(s) || podeConcluirTroca(s)
})

const atualizarStatusPedido = async (novoStatus: string, observacao: string = '') => {
  if (!pedido.value) return
  loadingAcao.value = true

  const payload = { statusNovo: novoStatus, observacao }
  const result = await PedidoAdminController.updateStatus(pedido.value.id, payload)

  loadingAcao.value = false
  if (result.success) {
    modais.sucesso = true
    await carregarDadosPedido()
  } else {
    alert(result.message || 'Falha ao atualizar o status.')
  }
}

const abrirModalConfirmacaoEntrega = () => {
  modais.entrega = true
}
const confirmarEntregaApi = async () => {
  modais.entrega = false
  await atualizarStatusPedido('ENTREGUE', 'Entrega confirmada pelo administrador.')
}

const abrirModalRejeitarTroca = () => {
  motivoRejeicao.value = ''
  modais.rejeitarTroca = true
}
const rejeitarTrocaApi = async () => {
  modais.rejeitarTroca = false
  await atualizarStatusPedido('TROCA_RECUSADA', `Troca recusada. Motivo: ${motivoRejeicao.value}`)
}

const abrirModalConcluirTroca = () => {
  if (!pedido.value?.solicitacoesTroca || pedido.value.solicitacoesTroca.length === 0) {
    alert('Nenhuma solicitação de troca encontrada neste pedido para ser concluída.')
    return
  }

  const solicitacao = pedido.value.solicitacoesTroca[pedido.value.solicitacoesTroca.length - 1]
  trocaAtivaId.value = solicitacao.id

  itensProcessamentoTroca.value = solicitacao.itensParaTroca.map((item: any) => ({
    itemTrocaId: item.id,
    nomeProduto: obterNomeProdutoDeTroca(item.pedidoItemId),
    quantidade: item.quantidade || 1,
    voltarAoEstoque: true,
  }))

  modais.concluirTroca = true
}

const concluirTrocaApi = async () => {
  if (!trocaAtivaId.value) return
  loadingAcao.value = true

  const payload = {
    status: 'TROCADO',
    itens: itensProcessamentoTroca.value.map((i) => ({
      itemTrocaId: i.itemTrocaId,
      voltarAoEstoque: i.voltarAoEstoque,
    })),
  }

  const result = await TrocaAdminController.concluir(trocaAtivaId.value, payload)

  loadingAcao.value = false
  modais.concluirTroca = false

  if (result.success) {
    modais.sucesso = true
    await carregarDadosPedido()
  } else {
    alert(result.message || 'Erro ao finalizar a troca.')
  }
}

const voltarParaLista = () => router.push({ name: 'admin-pedidos-listagem' })

const obterCodigoProduto = (item: any) =>
  item.produtoVariacao?.produto?.codigo ||
  item.variacao?.produto?.codigo ||
  item.codigoProduto ||
  'N/A'
const obterNomeProduto = (item: any) =>
  item.produtoVariacao?.produto?.nome || item.variacao?.produto?.nome || item.nome || 'Produto'

const formatarMoeda = (valor: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor || 0)

const totalDescontosAplicados = computed(() => {
  if (!pedido.value || !pedido.value.pagamentos) return 0
  return pedido.value.pagamentos
    .filter((p: any) => p.metodo === 'CUPOM_PROMOCIONAL' || p.metodo === 'CUPOM_TROCA')
    .reduce((acc: number, p: any) => acc + Number(p.valor), 0)
})

const formatarNomePagamento = (pagamento: any) => {
  if (!pagamento) return ''
  const metodo = pagamento.metodo || ''

  if (metodo === 'CARTAO_CREDITO' || pagamento.cartao) {
    const final = pagamento.cartao?.ultimos4 || '****'
    return `Cartão **** ${final}`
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

const isCupomDesconto = (metodo: string) => {
  return metodo === 'CUPOM_PROMOCIONAL' || metodo === 'CUPOM_TROCA'
}

const formatarDataCurta = (dataStr: string) => {
  if (!dataStr) return '-'
  const d = new Date(dataStr)
  return isNaN(d.getTime()) ? '-' : d.toLocaleDateString('pt-BR')
}
const formatarHora = (dataStr: string) => {
  if (!dataStr) return '-'
  const d = new Date(dataStr)
  return isNaN(d.getTime())
    ? '-'
    : d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

const formatarStatusExibicao = (status: string) => {
  if (!status) return 'Processando'
  return status
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/(^\w|\s\w)/g, (c) => c.toUpperCase())
}

const getStatusColorClass = (status: string) => {
  const s = status?.toUpperCase() || ''
  if (['ENTREGUE', 'TROCADO', 'APROVADO', 'PAGAMENTO_APROVADO', 'FINALIZADO'].includes(s))
    return 'success'
  if (['REPROVADO', 'CANCELADO', 'TROCA_RECUSADA'].includes(s)) return 'danger'
  if (['EM_TRANSITO', 'EM_TROCA', 'TROCA_AUTORIZADA'].includes(s)) return 'warning'
  return 'primary-100'
}

const getBadgeClassForTimeline = (status: string) => {
  const s = status?.toUpperCase() || ''
  if (['ENTREGUE', 'TROCADO', 'APROVADO', 'PAGAMENTO_APROVADO', 'FINALIZADO'].includes(s))
    return 'bg-success-soft text-success'
  if (['REPROVADO', 'CANCELADO', 'TROCA_RECUSADA'].includes(s)) return 'bg-danger-soft text-danger'
  if (['EM_TRANSITO', 'EM_TROCA', 'TROCA_AUTORIZADA'].includes(s))
    return 'bg-warning-soft text-warning'
  return 'bg-neutral-20 text-neutral-80'
}

const historicoOrdenado = computed(() => {
  if (!pedido.value?.historicoStatus) return []
  return [...pedido.value.historicoStatus].sort((a: any, b: any) => {
    const d1 = new Date(a.dataAlteracao).getTime()
    const d2 = new Date(b.dataAlteracao).getTime()
    return d2 - d1 
  })
})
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
  display: inline-flex;
  align-items: center;
  background: transparent;
  border: none;
  color: var(--primary-100);
  cursor: pointer;
  font-weight: var(--font-medium);
  font-size: 14px;
  padding: 0;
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
  min-width: 140px;
}
.uppercase {
  text-transform: uppercase;
}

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
  bottom: -2px;
  left: 0;
  width: 100%;
  height: 2px;
  background-color: var(--primary-100);
}

.details-card {
  background-color: var(--white);
  border: 1px solid var(--secondary-40);
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
}
.card-actions-wrapper {
  display: flex;
  align-items: center;
  gap: 16px;
}
.btn-action {
  min-width: 160px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.exchange-request-card {
  border: 1px solid var(--secondary-40);
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
}

.bg-warning-soft-custom {
  background-color: #fffbeb;
  border-color: #fde047;
}
.bg-danger-soft-custom {
  background-color: #fef2f2;
  border-color: #fecaca;
}
.bg-success-soft-custom {
  background-color: #f0fdf4;
  border-color: #bbf7d0;
}

.exchange-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px dashed var(--secondary-40);
  padding-bottom: 12px;
}
.motivo-box {
  background-color: var(--white);
  border-left: 4px solid var(--primary-100);
  padding: 12px 16px;
  border-radius: 4px;
}

.items-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
}
.item-spec-box {
  border-right: 1px solid var(--secondary-40);
  padding-right: 16px;
}
.items-grid .item-spec-box:last-child {
  border-right: none;
}
.text-muted {
  color: var(--neutral-60);
}

.values-triple-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}
.values-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.payment-row-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  max-width: 280px;
}
.border-left-desktop {
  border-left: 1px solid var(--secondary-40);
  padding-left: 24px;
}

.table-container {
  background-color: var(--white);
  border: 1px solid var(--secondary-40);
  border-radius: 12px;
  overflow: hidden;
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
  box-shadow: 0 0 0 4px var(--white);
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
  margin-bottom: 24px;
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

.troca-item-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid var(--neutral-20);
}
.troca-item-row:last-child {
  border-bottom: none;
}
.switch-wrapper {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}
.switch-container {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
  margin: 0;
}
.switch-input {
  opacity: 0;
  width: 0;
  height: 0;
}
.switch-track {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--neutral-40);
  transition: 0.3s;
  border-radius: 24px;
}
.switch-track:before {
  position: absolute;
  content: '';
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}
.switch-input:checked + .switch-track {
  background-color: #38a169;
}
.switch-input:checked + .switch-track:before {
  transform: translateX(20px);
}

.confirmation-popup-box {
  width: 340px;
  padding: 24px;
  align-items: center;
}
.modal-warning-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: #fef08a;
  display: flex;
  align-items: center;
  justify-content: center;
}
.info-exclamation-mark {
  color: #ca8a04;
  font-size: 24px;
  font-weight: bold;
}
.popup-actions-row {
  display: flex;
  gap: 12px;
  width: 100%;
}
.popup-btn {
  flex: 1;
  height: 40px;
}
.btn-yellow-action {
  background-color: #d9b832 !important;
  border-color: #d9b832 !important;
  color: #ffffff !important;
}
.btn-yellow-action:hover {
  opacity: 0.9;
}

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

.bg-neutral-20 {
  background-color: var(--neutral-20);
}
.text-neutral-80 {
  color: var(--neutral-80);
}

.border-bottom {
  border-bottom: 1px solid var(--secondary-40);
}
.border-primary {
  border: 1px solid var(--primary-100);
}
.pb-2 {
  padding-bottom: 8px;
}
.pt-2 {
  padding-top: 8px;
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
.mb-3 {
  margin-bottom: 16px;
}
.mb-4 {
  margin-bottom: 24px;
}
.text-center {
  text-align: center;
}
.w-100 {
  width: 100%;
}

@media (max-width: 768px) {
  .values-triple-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  .border-left-desktop {
    border-left: none;
    padding-left: 0;
    border-top: 1px solid var(--secondary-40);
    padding-top: 16px;
  }
}
</style>
