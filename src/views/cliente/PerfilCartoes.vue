<template>
  <div @click="closeAllDropdowns">
    <h3 class="fw-bold size-20 neutral-100 form-title">Cartões</h3>

    <p v-if="cards.length === 0" class="size-14 neutral-80 empty-msg">Nenhum cartão adicionado.</p>

    <div class="card-grid" v-if="cards.length > 0">
      <div v-for="card in cards" :key="card.id" class="cartao-card">
        <div
          style="
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            width: 100%;
          "
        >
          <span class="fw-bold size-16 primary-100">
            **** **** **** {{ card.ultimos4 || card.numeroCartao?.slice(-4) }}
            <span v-if="card.preferencial" class="primary-100 size-14 fw-medium"
              ><br />(Preferencial)</span
            >
          </span>

          <div class="cartao-actions">
            <button type="button" class="icon-btn" @click="editCard(card)">
              <img :src="iconEdit" alt="Editar preferência" />
            </button>
            <button type="button" class="icon-btn" @click="openDeleteModal(card.id)">
              <img :src="iconTrash" alt="Excluir" />
            </button>
          </div>
        </div>

        <p class="fw-regular size-14 neutral-80 cartao-text">
          Nome: {{ card.nomeImpresso }}<br />
          Bandeira: {{ getLabel(dominios.bandeirasCartao, card.bandeira?.id || card.bandeiraId) }}
        </p>
      </div>
    </div>

    <button
      v-if="!isCardFormOpen"
      type="button"
      @click="openCardForm"
      class="btn btn--sm btn--primary btn-auto mt-24"
    >
      <img :src="iconAddWhite" alt="" class="btn-icon" />
      Adicionar cartão
    </button>

    <div v-if="isCardFormOpen" class="card-form-card">
      <h4 class="fw-bold size-16 primary-100 mb-24">
        {{ editingCardId ? 'Editar Preferência do Cartão' : 'Novo Cartão' }}
      </h4>

      <div class="register-form">
        <template v-if="!editingCardId">
          <div class="field">
            <label class="field__label">Nome impresso no cartão</label>
            <input type="text" class="input" v-model="cardForm.nomeImpresso" />
          </div>

          <div class="form-row">
            <div class="field">
              <label class="field__label">Número</label>
              <input
                type="text"
                class="input"
                placeholder="0000 0000 0000 0000"
                v-model="cardForm.numeroCartao"
                @input="cardForm.numeroCartao = normalizeCardNumber($event.target.value)"
              />
            </div>
            <div class="field" style="flex: 0 0 120px">
              <label class="field__label">Validade</label>
              <input
                type="text"
                class="input"
                placeholder="MM/AAAA"
                v-model="cardForm.dataValidade"
                @input="formatCardDate($event)"
              />
            </div>
          </div>

          <div class="form-row">
            <div class="field">
              <label class="field__label">Código de segurança (CVV)</label>
              <input
                type="text"
                class="input"
                placeholder="000"
                v-model="cardForm.codigoSeguranca"
                @input="cardForm.codigoSeguranca = onlyNumbers($event.target.value).slice(0, 4)"
              />
            </div>
            <div class="field">
              <label class="field__label">Bandeira</label>
              <div class="dropdown" :class="{ 'dropdown--open': dropdowns.bandeiraId }">
                <div class="dropdown__header" @click.stop="toggleDropdown('bandeiraId')">
                  <span
                    class="dropdown__selected"
                    :class="{ 'dropdown__selected--placeholder': !cardForm.bandeiraId }"
                  >
                    {{ getLabel(dominios.bandeirasCartao, cardForm.bandeiraId) || 'Selecione' }}
                  </span>
                  <div class="dropdown__icon">
                    <img :src="iconArrowDown" class="arrow-icon" />
                  </div>
                </div>
                <div class="dropdown__list" v-show="dropdowns.bandeiraId">
                  <div
                    v-for="item in dominios.bandeirasCartao"
                    :key="item.id"
                    class="dropdown__option"
                    @click="selectOption('bandeiraId', cardForm, 'bandeiraId', item.id)"
                  >
                    {{ item.label }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>

        <template v-else>
          <div class="field">
            <div
              class="cartao-card"
              style="padding: 16px; background-color: var(--white-gray); border: none"
            >
              <span class="fw-medium size-14 neutral-80">
                Cartão selecionado: **** **** **** {{ cardForm.ultimos4 }} ({{
                  cardForm.nomeImpresso
                }})
              </span>
            </div>
          </div>
        </template>

        <div v-if="isFirstOrOnlyCard" class="form-row" style="margin-top: 16px">
          <span class="size-14 primary-100 fw-bold">★ Este é o seu cartão preferencial</span>
        </div>

        <div v-else class="checkbox-container" style="margin-top: 16px" @click="togglePreferencial">
          <input type="checkbox" class="checkbox-input" :checked="cardForm.preferencial" readonly />
          <span class="checkmark"></span>
          <span class="size-14 neutral-80">Definir como cartão preferencial</span>
        </div>

        <div class="form-row form-actions" style="margin-top: 16px">
          <button
            type="button"
            @click="closeCardForm"
            class="btn btn--sm btn--white-secondary btn-auto"
            :disabled="isLoading"
          >
            Cancelar
          </button>
          <button
            type="button"
            @click="saveCard"
            class="btn btn--sm btn--secondary btn-auto"
            :disabled="isLoading"
          >
            <img :src="iconSaveWhite" alt="" class="btn-icon" />
            {{ isLoading ? 'Salvando...' : editingCardId ? 'Salvar preferência' : 'Salvar cartão' }}
          </button>
        </div>
      </div>
    </div>

    <div class="modal-overlay" :class="{ 'modal-overlay--open': activeModal === 'deleteConfirm' }">
      <div class="modal-box">
        <div class="modal__icon modal__icon--danger">
          <img :src="iconAlertRed" alt="Atenção" />
        </div>
        <h2 class="modal__title">Excluir cartão de crédito?</h2>
        <p class="modal__description">
          Você está prestes a excluir o cartão de crédito cadastrado. Essa ação não poderá ser
          desfeita.
        </p>
        <div class="modal__footer">
          <button
            type="button"
            class="btn btn--lg btn--danger-soft"
            @click="closeModal"
            :disabled="isLoading"
          >
            Cancelar
          </button>
          <button
            type="button"
            class="btn btn--lg btn--danger"
            @click="confirmDelete"
            :disabled="isLoading"
          >
            {{ isLoading ? 'Excluindo...' : 'Excluir' }}
          </button>
        </div>
      </div>
    </div>

    <div class="modal-overlay" :class="{ 'modal-overlay--open': activeModal === 'deleteSuccess' }">
      <div class="modal-box">
        <div class="modal__icon modal__icon--success">
          <img :src="iconCheckGreen" alt="Sucesso" />
        </div>
        <h2 class="modal__title">Cartão de crédito excluído!</h2>
        <p class="modal__description">O cartão de crédito cadastrado foi excluído com sucesso.</p>
        <div class="modal__footer">
          <button type="button" class="btn btn--lg btn--success" @click="closeModal">Fechar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'

import { DominioController } from '../../controllers/shared/dominio.controller'
import { CartaoController } from '../../controllers/cliente/cartao.controller'

import { normalizeCardNumber, onlyNumbers } from '../../utils/masks.ts'

import iconEdit from '../../assets/icons/edit-secondary.svg'
import iconTrash from '../../assets/icons/trash-danger.svg'
import iconAddWhite from '../../assets/icons/add-white.svg'
import iconSaveWhite from '../../assets/icons/save-white.svg'
import iconArrowDown from '../../assets/icons/arrow-down-secondary.svg'
import iconAlertRed from '../../assets/icons/modal-error.svg'
import iconCheckGreen from '../../assets/icons/modal-success.svg'

const isLoading = ref(false)
const activeModal = ref(null)
const cardToDelete = ref(null)

const showModal = (modalName) => {
  activeModal.value = modalName
}

const closeModal = () => {
  activeModal.value = null
  cardToDelete.value = null
}

const dominios = reactive({
  bandeirasCartao: [],
})

const getLabel = (array, valueOrId) => {
  if (!array || array.length === 0 || !valueOrId) return ''
  const item = array.find((i) => i.value === valueOrId || i.id === valueOrId)
  return item ? item.label : valueOrId
}

const dropdowns = reactive({
  bandeiraId: false,
})

const toggleDropdown = (key) => {
  Object.keys(dropdowns).forEach((k) => {
    if (k !== key) dropdowns[k] = false
  })
  dropdowns[key] = !dropdowns[key]
}

const selectOption = (dropdownKey, targetObj, targetProp, value) => {
  targetObj[targetProp] = value
  dropdowns[dropdownKey] = false
}

const closeAllDropdowns = () => {
  Object.keys(dropdowns).forEach((k) => {
    dropdowns[k] = false
  })
}

const isCardFormOpen = ref(false)
const editingCardId = ref(null)
const cards = ref([])

const fetchCards = async () => {
  try {
    const result = await CartaoController.list()
    if (result.success && result.data) {
      cards.value = result.data
    }
  } catch (error) {
    console.error('Erro ao buscar cartões:', error)
  }
}

onMounted(async () => {
  try {
    const result = await DominioController.getAll()
    if (result.success && result.data && result.data.bandeirasCartao) {
      dominios.bandeirasCartao = result.data.bandeirasCartao
    }
    await fetchCards()
  } catch (error) {
    console.error('Erro na requisição inicial:', error)
  }
})

const cardForm = reactive({
  numeroCartao: '',
  ultimos4: '',
  nomeImpresso: '',
  codigoSeguranca: '',
  dataValidade: '',
  bandeiraId: '',
  preferencial: false,
})

const formatCardDate = (event) => {
  let v = onlyNumbers(event.target.value).slice(0, 6)
  if (v.length >= 3) {
    v = v.replace(/(\d{2})(\d{1,4})/, '$1/$2')
  }
  cardForm.dataValidade = v
}

const isFirstOrOnlyCard = computed(() => {
  return (
    cards.value.length === 0 ||
    (cards.value.length === 1 && editingCardId.value === cards.value[0].id)
  )
})

const togglePreferencial = () => {
  if (cardForm.preferencial) {
    const hasOtherPreferred = cards.value.some(
      (c) => c.id !== editingCardId.value && c.preferencial,
    )
    if (!hasOtherPreferred) {
      alert('Você precisa ter pelo menos um cartão preferencial definido.')
      return
    }
  }
  cardForm.preferencial = !cardForm.preferencial
}

const resetCardForm = () => {
  Object.keys(cardForm).forEach((k) => {
    if (typeof cardForm[k] === 'boolean') cardForm[k] = false
    else cardForm[k] = ''
  })
  editingCardId.value = null
}

const openCardForm = () => {
  resetCardForm()
  isCardFormOpen.value = true
}

const closeCardForm = () => {
  isCardFormOpen.value = false
  resetCardForm()
}

const saveCard = async () => {
  isLoading.value = true

  try {
    let result

    if (editingCardId.value) {
      if (!cardForm.preferencial) {
        const hasOtherPreferred = cards.value.some(
          (c) => c.id !== editingCardId.value && c.preferencial,
        )
        if (!hasOtherPreferred) {
          alert('É necessário ter um cartão preferencial.')
          isLoading.value = false
          return
        }
      }

      result = await CartaoController.updatePreferencial(editingCardId.value, cardForm.preferencial)
    } else {
      if (!cardForm.numeroCartao || !cardForm.bandeiraId) {
        alert('Preencha os dados obrigatórios do cartão!')
        isLoading.value = false
        return
      }

      if (isFirstOrOnlyCard.value) {
        cardForm.preferencial = true
      } else if (!cardForm.preferencial) {
        const hasOtherPreferred = cards.value.some((c) => c.preferencial)
        if (!hasOtherPreferred) cardForm.preferencial = true
      }

      result = await CartaoController.create(cardForm)
    }

    if (result.success) {
      await fetchCards()
      closeCardForm()
    } else {
      alert(result.message || 'Erro ao salvar o cartão.')
    }
  } catch (error) {
    console.error('Erro ao salvar cartão:', error)
    alert('Erro inesperado no servidor.')
  } finally {
    isLoading.value = false
  }
}

const editCard = (card) => {
  editingCardId.value = card.id
  cardForm.ultimos4 = card.ultimos4 || card.numeroCartao?.slice(-4) || ''
  cardForm.nomeImpresso = card.nomeImpresso
  cardForm.preferencial = card.preferencial

  isCardFormOpen.value = true
}

const openDeleteModal = (id) => {
  cardToDelete.value = id
  showModal('deleteConfirm')
}

const confirmDelete = async () => {
  if (!cardToDelete.value) return

  isLoading.value = true
  try {
    const result = await CartaoController.remove(cardToDelete.value)

    if (result.success) {
      await fetchCards()
      showModal('deleteSuccess')
    } else {
      alert(result.message || 'Erro ao excluir o cartão.')
      closeModal()
    }
  } catch (error) {
    console.error('Erro ao excluir:', error)
    alert('Erro inesperado no servidor.')
    closeModal()
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
/* ================= CARTÕES ================= */
.form-title {
  margin: 0 0 32px 0;
}

.mt-24 {
  margin-top: 24px;
}

.mb-24 {
  margin-bottom: 24px;
}

/* ================= GRID DE CARTÕES ================= */
.card-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  width: 100%;
}

.cartao-card {
  border: 1px solid var(--neutral-20);
  border-radius: 16px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  background-color: var(--white);
  box-sizing: border-box;
}

.cartao-text {
  margin: 0;
  line-height: 1.5;
}

/* Ações do Card (Lápis e Lixeira) */
.cartao-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon-btn {
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s;
}
.icon-btn:hover {
  opacity: 0.7;
}
.icon-btn img {
  width: 18px;
  height: 18px;
  object-fit: contain;
}

/* ================= FORMULÁRIO INLINE ================= */
.card-form-card {
  border: 1px solid var(--neutral-20);
  border-radius: 16px;
  padding: 24px;
  background-color: var(--white);
  margin-top: 24px;
}

.register-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-row {
  display: flex;
  gap: 16px;
}

.form-row .field {
  flex: 1;
}

/* Checkbox Customizado */
.checkbox-container {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

/* Botões de Ação do Formulário */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
}

.btn-auto {
  width: auto !important;
  padding: 0 24px !important;
  gap: 8px;
}

.btn-icon {
  width: 20px;
  height: 20px;
  object-fit: contain;
}

/* Responsividade do Grid e Form */
@media (max-width: 992px) {
  .card-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .form-row {
    flex-direction: column;
    gap: 20px;
  }
}
</style>
