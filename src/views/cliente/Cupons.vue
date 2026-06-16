<template>
  <main class="cupons-page">
    <div class="cupons-container">
      <header class="cupons-header">
        <h1 class="fw-bold size-24 primary-100">Cupons promocionais</h1>
        <p class="fw-regular size-14 neutral-80 mt-4">Confira todos nossos cupons disponíveis.</p>
      </header>

      <div v-if="isLoading" class="loading-state size-16 neutral-80 text-center">
        Carregando cupons disponíveis...
      </div>

      <div v-else-if="cupons.length === 0" class="empty-state size-16 neutral-80 text-center">
        Nenhum cupom disponível no momento.
      </div>

      <div v-else class="cupons-grid">
        <article v-for="cupom in cupons" :key="cupom.id" class="cupom-card">
          <div class="cupom-card__top">
            <div class="cupom-icon-wrapper">
              <img :src="iconTicket" alt="Cupom" />
            </div>
            <div class="cupom-info">
              <span class="fw-regular size-14 neutral-100">Cupom promocional</span>
              <span class="fw-bold size-18 primary-100">{{ cupom.valorFormatado }}</span>
            </div>
          </div>

          <div class="cupom-card__details">
            <p class="size-12 neutral-80 mb-4">
              <strong>Código:</strong> <span class="primary-100 fw-bold">{{ cupom.codigo }}</span>
            </p>
            <p class="size-12 neutral-80">
              <strong>Validade:</strong> {{ formatarData(cupom.dataValidade) }}
            </p>
          </div>

          <button
            type="button"
            class="btn btn--sm w-100"
            :class="cupom.resgatado || !cupom.ativo ? 'btn--disabled' : 'btn--primary'"
            @click="resgatarCupom(cupom)"
            :disabled="cupom.resgatado || !cupom.ativo || isResgatando === cupom.id"
          >
            {{
              cupom.resgatado
                ? 'Resgatado'
                : !cupom.ativo
                  ? 'Inativo'
                  : isResgatando === cupom.id
                    ? 'Resgatando...'
                    : 'Eu quero'
            }}
          </button>
        </article>
      </div>
    </div>

    <div class="modal-overlay" :class="{ 'modal-overlay--open': modal.isOpen }">
      <div class="modal-box modal-box--centered">
        <div
          class="modal__icon"
          :class="modal.isSuccess ? 'modal__icon--success' : 'modal__icon--danger'"
        >
          <img :src="modal.isSuccess ? iconCheckGreen : iconAlertRed" alt="Ícone de Feedback" />
        </div>
        <h2 class="modal__title">{{ modal.title }}</h2>
        <p class="modal__description">{{ modal.message }}</p>
        <div class="modal__footer">
          <button
            type="button"
            class="btn btn--lg"
            :class="modal.isSuccess ? 'btn--success' : 'btn--danger'"
            @click="closeModal"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'

import { CupomPromocionalClienteController } from '../../controllers/cliente/cupom-promocional.controller'
import { CarteiraClienteController } from '../../controllers/cliente/carteira.controller'

import iconTicket from '../../assets/icons/coupon-promo-secondary.svg'
import iconCheckGreen from '../../assets/icons/modal-success.svg'
import iconAlertRed from '../../assets/icons/modal-error.svg'

const cupons = ref([])
const isLoading = ref(true)
const isResgatando = ref(null)

const modal = ref({
  isOpen: false,
  isSuccess: true,
  title: '',
  message: '',
})

const fetchCupons = async () => {
  isLoading.value = true
  try {
    const result = await CupomPromocionalClienteController.listAll()
    if (result.success && result.data) {
      cupons.value = result.data.map((c) => ({ ...c, resgatado: false }))
    }
  } catch (error) {
    console.error('Erro ao buscar cupons:', error)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchCupons()
})

const resgatarCupom = async (cupom) => {
  if (cupom.resgatado || !cupom.ativo) return

  isResgatando.value = cupom.id

  try {
    const result = await CarteiraClienteController.resgatarCupom(cupom.codigo)

    if (result.success) {
      cupom.resgatado = true 
      showModal(
        true,
        'Cupom Resgatado!',
        result.message || 'Cupom adicionado à sua carteira com sucesso.',
      )
    } else {
      showModal(
        false,
        'Não foi possível resgatar',
        result.message || 'Este cupom já foi resgatado ou está inválido.',
      )
    }
  } catch (error) {
    console.error('Erro no resgate:', error)
    showModal(false, 'Erro', 'Ocorreu um erro inesperado ao tentar resgatar o cupom.')
  } finally {
    isResgatando.value = null
  }
}

const formatarData = (dataStr) => {
  if (!dataStr) return 'Sem validade'
  const data = new Date(dataStr)
  data.setMinutes(data.getMinutes() + data.getTimezoneOffset())
  return data.toLocaleDateString('pt-BR')
}

const showModal = (isSuccess, title, message) => {
  modal.value = { isOpen: true, isSuccess, title, message }
}

const closeModal = () => {
  modal.value.isOpen = false
}
</script>

<style scoped>
.cupons-page {
  background-color: var(--white);
  min-height: calc(100vh - 68px - 95px); 
  padding: 40px 5%;
}

.cupons-container {
  max-width: 1400px;
  margin: 0 auto;
}

.cupons-header {
  margin-bottom: 40px;
}

.mt-4 {
  margin-top: 4px;
}
.mb-4 {
  margin-bottom: 4px;
}
.text-center {
  text-align: center;
}
.w-100 {
  width: 100% !important;
}

/* ================= GRID DE CUPONS ================= */
.cupons-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

/* ================= CARD DO CUPOM ================= */
.cupom-card {
  display: flex;
  flex-direction: column;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid var(--neutral-20);
  background-color: var(--white);
  box-sizing: border-box;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.cupom-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.05);
}

.cupom-card__top {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.cupom-icon-wrapper {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 2px solid var(--secondary-100);
  background-color: var(--white-gray);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.cupom-icon-wrapper img {
  width: 28px;
  height: 28px;
  object-fit: contain;
}

.cupom-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
}

.cupom-card__details {
  margin-bottom: 24px;
  padding: 12px;
  background-color: var(--white-gray);
  border-radius: 8px;
}

/* ================= BOTÃO DESABILITADO ================= */
.btn--disabled {
  background-color: var(--neutral-30) !important;
  color: var(--neutral-60) !important;
  border: none !important;
  cursor: not-allowed !important;
}

/* ================= RESPONSIVIDADE ================= */
@media (max-width: 1200px) {
  .cupons-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 900px) {
  .cupons-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .cupons-grid {
    grid-template-columns: 1fr;
  }
}
</style>
