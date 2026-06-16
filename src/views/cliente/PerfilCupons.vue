<template>
  <div>
    <h3 class="fw-bold size-20 neutral-100 form-title">Meus cupons</h3>

    <div class="resgate-card mb-32">
      <div class="resgate-content">
        <h4 class="fw-bold size-16 primary-100">Adicionar novo cupom</h4>
        <p class="fw-regular size-14 neutral-80">
          Tem um código promocional? Resgate-o aqui para usar em suas compras.
        </p>
      </div>
      <div class="resgate-form">
        <input
          type="text"
          class="input"
          placeholder="Digite o código do cupom"
          v-model="codigoResgate"
          @keyup.enter="handleResgatar"
        />
        <button
          type="button"
          class="btn btn--lg btn--primary btn-resgatar"
          @click="handleResgatar"
          :disabled="isLoadingResgate || !codigoResgate"
        >
          {{ isLoadingResgate ? 'Resgatando...' : 'Resgatar' }}
        </button>
      </div>
    </div>

    <h4 class="fw-bold size-18 neutral-100 mb-16">Cupons Promocionais</h4>
    <div v-if="carteira.promocionais.length > 0" class="perfil-cupons-grid mb-32">
      <article v-for="cupom in carteira.promocionais" :key="cupom.id" class="perfil-coupon-card">
        <div class="perfil-coupon-top">
          <div class="perfil-coupon-icon-wrapper">
            <img :src="iconTicket" alt="Ícone Cupom" />
          </div>
          <div class="perfil-coupon-info">
            <span class="fw-medium size-12 secondary-100">CUPOM PROMOCIONAL</span>
            <span class="fw-bold size-20 primary-100">{{ cupom.valorFormatado }}</span>
          </div>
        </div>

        <div class="cupom-codigo-box">
          <span class="fw-bold size-16 neutral-100">{{ cupom.codigo }}</span>
        </div>

        <button
          type="button"
          class="btn btn--sm btn--white-secondary w-100"
          @click="copiarCodigo(cupom.codigo)"
        >
          Copiar código
        </button>
      </article>
    </div>
    <p v-else class="fw-regular size-14 neutral-60 mb-32 empty-msg">
      Você não possui cupons promocionais no momento.
    </p>

    <h4 class="fw-bold size-18 neutral-100 mb-16">Cupons de Troca</h4>
    <div v-if="carteira.trocas.length > 0" class="perfil-cupons-grid">
      <article
        v-for="cupom in carteira.trocas"
        :key="cupom.id"
        class="perfil-coupon-card troca-card"
      >
        <div class="perfil-coupon-top">
          <div class="perfil-coupon-icon-wrapper wrapper-troca">
            <img :src="iconTicket" alt="Ícone Cupom" />
          </div>
          <div class="perfil-coupon-info">
            <span class="fw-medium size-12 danger">VALE TROCA</span>
            <span class="fw-bold size-20 primary-100">{{ cupom.valorFormatado }}</span>
          </div>
        </div>

        <div class="cupom-codigo-box">
          <span class="fw-bold size-16 neutral-100">{{ cupom.codigo }}</span>
        </div>

        <button
          type="button"
          class="btn btn--sm btn--white-secondary w-100"
          @click="copiarCodigo(cupom.codigo)"
        >
          Copiar código
        </button>
      </article>
    </div>
    <p v-else class="fw-regular size-14 neutral-60 mb-32 empty-msg">
      Você não possui vales de troca no momento.
    </p>

    <div class="modal-overlay" :class="{ 'modal-overlay--open': isModalOpen }">
      <div class="modal-box">
        <div class="modal__icon modal__icon--success">
          <img :src="iconCheckGreen" alt="Sucesso" />
        </div>
        <h2 class="modal__title">Código copiado!</h2>
        <p class="modal__description">
          O código do cupom foi copiado para a sua área de transferência. Cole-o no carrinho de
          compras!
        </p>
        <div class="modal__footer">
          <button type="button" class="btn btn--lg btn--success" @click="closeModal">
            Entendido
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { CarteiraClienteController } from '../../controllers/cliente/carteira.controller'

import iconTicket from '../../assets/icons/coupon-promo-secondary.svg'
import iconCheckGreen from '../../assets/icons/modal-success.svg'

const carteira = reactive({
  promocionais: [],
  trocas: [],
})

const isLoading = ref(false)
const isLoadingResgate = ref(false)
const codigoResgate = ref('')
const isModalOpen = ref(false)

const fetchCarteira = async () => {
  isLoading.value = true
  try {
    const result = await CarteiraClienteController.getMinhaCarteira()
    if (result.success && result.data) {
      carteira.promocionais = result.data.promocionais
      carteira.trocas = result.data.trocas
    }
  } catch (error) {
    console.error('Erro ao buscar a carteira: ', error)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchCarteira()
})

const handleResgatar = async () => {
  if (!codigoResgate.value.trim()) return

  isLoadingResgate.value = true
  try {
    const result = await CarteiraClienteController.resgatarCupom(codigoResgate.value.trim())

    if (result.success) {
      alert(result.message || 'Cupom adicionado com sucesso!')
      codigoResgate.value = ''
      await fetchCarteira()
    } else {
      alert(result.message || 'Erro ao resgatar o cupom.')
    }
  } catch (error) {
    console.error('Erro no resgate:', error)
    alert('Ocorreu um erro inesperado ao resgatar o cupom.')
  } finally {
    isLoadingResgate.value = false
  }
}

const copiarCodigo = async (codigo) => {
  try {
    await navigator.clipboard.writeText(codigo)
    isModalOpen.value = true
  } catch (err) {
    console.error('Erro ao copiar o código do cupom: ', err)
    alert('Erro ao copiar o código. Tente manualmente.')
  }
}

const closeModal = () => {
  isModalOpen.value = false
}
</script>

<style scoped>
.form-title {
  margin: 0 0 32px 0;
}

.mb-16 {
  margin-bottom: 16px;
}
.mb-32 {
  margin-bottom: 32px;
}
.w-100 {
  width: 100% !important;
}

.resgate-card {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 24px;
  background-color: var(--primary-soft);
  border-radius: 16px;
  border: 1px dashed var(--primary-100);
  gap: 24px;
}

.resgate-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.resgate-content h4,
.resgate-content p {
  margin: 0;
}

.resgate-form {
  display: flex;
  gap: 12px;
  flex: 1;
  max-width: 400px;
}

.btn-resgatar {
  width: 120px !important;
  flex-shrink: 0;
}

/* ================= GRID DE CUPONS ================= */
.perfil-cupons-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  width: 100%;
}

.perfil-coupon-card {
  display: flex;
  flex-direction: column;
  padding: 24px;
  gap: 20px;
  border-radius: 16px;
  border: 1px solid var(--neutral-20);
  background-color: var(--white);
  box-sizing: border-box;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.perfil-coupon-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.05);
}

/* Variante para Cupom de Troca */
.troca-card {
  border-color: var(--danger-soft);
}

.perfil-coupon-top {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16px;
}

.perfil-coupon-icon-wrapper {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 2px solid var(--secondary-100);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background-color: var(--white-gray);
}

.wrapper-troca {
  border-color: var(--danger);
  background-color: var(--danger-soft);
}

.perfil-coupon-icon-wrapper img {
  width: 24px;
  height: 24px;
  object-fit: contain;
}

.perfil-coupon-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
}

.perfil-coupon-info span {
  line-height: 1.2;
}

/* Caixa com borda tracejada onde fica o código */
.cupom-codigo-box {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 12px;
  background-color: var(--white-gray);
  border: 2px dashed var(--neutral-40);
  border-radius: 8px;
}

.empty-msg {
  padding: 24px;
  background-color: var(--white-gray);
  border-radius: 8px;
  text-align: center;
}

/* Responsividade */
@media (max-width: 992px) {
  .perfil-cupons-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .resgate-card {
    flex-direction: column;
    align-items: flex-start;
  }
  .resgate-form {
    width: 100%;
    max-width: 100%;
  }
}

@media (max-width: 768px) {
  .perfil-cupons-grid {
    grid-template-columns: 1fr;
  }
  .resgate-form {
    flex-direction: column;
  }
  .btn-resgatar {
    width: 100% !important;
  }
}
</style>
