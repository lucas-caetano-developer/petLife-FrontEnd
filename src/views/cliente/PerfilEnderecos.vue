<template>
  <div @click="closeAllDropdowns">
    <h3 class="fw-bold size-20 neutral-100 form-title">Endereços</h3>

    <p v-if="addresses.length === 0" class="size-14 neutral-80 empty-msg">
      Nenhum endereço adicionado.
    </p>

    <div class="address-grid" v-if="addresses.length > 0">
      <div v-for="addr in addresses" :key="addr.id" class="address-card">
        <div
          style="
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            width: 100%;
          "
        >
          <span class="fw-bold size-16 primary-100">{{ addr.nomeIdentificacao }}</span>

          <div class="address-actions">
            <button type="button" class="icon-btn" @click="editAddress(addr)">
              <img :src="iconEdit" alt="Editar" />
            </button>
            <button type="button" class="icon-btn" @click="openDeleteModal(addr.id)">
              <img :src="iconTrash" alt="Excluir" />
            </button>
          </div>
        </div>

        <p class="fw-regular size-14 neutral-80 address-text">
          {{ getLabel(dominios.tiposLogradouro, addr.tipoLogradouro) }} {{ addr.logradouro }},
          {{ addr.numero }}
          <span v-if="addr.bairro"><br />{{ addr.bairro }}</span>
          <br />{{ addr.nomeCidade }}, {{ addr.nomeEstado }} - {{ addr.cep }}
        </p>
      </div>
    </div>

    <button
      v-if="!isAddressFormOpen"
      type="button"
      @click="openAddressForm"
      class="btn btn--sm btn--primary btn-auto mt-24"
    >
      <img :src="iconAddWhite" alt="" class="btn-icon" />
      Adicionar endereço
    </button>

    <div v-if="isAddressFormOpen" class="address-form-card">
      <h4 class="fw-bold size-16 primary-100 mb-24">
        {{ editingAddressId ? 'Editar Endereço' : 'Novo Endereço' }}
      </h4>

      <div class="register-form">
        <div class="field">
          <label class="field__label">Apelido (Identificação)</label>
          <input
            type="text"
            class="input"
            placeholder="Ex: Casa, Trabalho"
            v-model="addressForm.nomeIdentificacao"
          />
        </div>

        <div class="field">
          <label class="field__label">Tipo de residência</label>
          <div class="dropdown" :class="{ 'dropdown--open': dropdowns.tipoResidencia }">
            <div class="dropdown__header" @click.stop="toggleDropdown('tipoResidencia')">
              <span
                class="dropdown__selected"
                :class="{ 'dropdown__selected--placeholder': !addressForm.tipoResidencia }"
              >
                {{ getLabel(dominios.tiposResidencia, addressForm.tipoResidencia) || 'Selecione' }}
              </span>
              <div class="dropdown__icon">
                <img :src="iconArrowDown" class="arrow-icon" />
              </div>
            </div>
            <div class="dropdown__list" v-show="dropdowns.tipoResidencia">
              <div
                v-for="item in dominios.tiposResidencia"
                :key="item.value"
                class="dropdown__option"
                @click="selectOption('tipoResidencia', addressForm, 'tipoResidencia', item.value)"
              >
                {{ item.label }}
              </div>
            </div>
          </div>
        </div>

        <div class="form-row">
          <div class="field">
            <label class="field__label">Tipo de endereço</label>
            <div class="dropdown" :class="{ 'dropdown--open': dropdowns.tipoEndereco }">
              <div class="dropdown__header" @click.stop="toggleDropdown('tipoEndereco')">
                <span
                  class="dropdown__selected"
                  :class="{ 'dropdown__selected--placeholder': !addressForm.tipoEndereco }"
                >
                  {{ getLabel(dominios.tiposEndereco, addressForm.tipoEndereco) || 'Selecione' }}
                </span>
                <div class="dropdown__icon">
                  <img :src="iconArrowDown" class="arrow-icon" />
                </div>
              </div>
              <div class="dropdown__list" v-show="dropdowns.tipoEndereco">
                <div
                  v-for="item in dominios.tiposEndereco"
                  :key="item.value"
                  class="dropdown__option"
                  @click="selectOption('tipoEndereco', addressForm, 'tipoEndereco', item.value)"
                >
                  {{ item.label }}
                </div>
              </div>
            </div>
          </div>
          <div class="field">
            <label class="field__label">Tipo de logradouro</label>
            <div class="dropdown" :class="{ 'dropdown--open': dropdowns.tipoLogradouro }">
              <div class="dropdown__header" @click.stop="toggleDropdown('tipoLogradouro')">
                <span
                  class="dropdown__selected"
                  :class="{ 'dropdown__selected--placeholder': !addressForm.tipoLogradouro }"
                >
                  {{
                    getLabel(dominios.tiposLogradouro, addressForm.tipoLogradouro) || 'Selecione'
                  }}
                </span>
                <div class="dropdown__icon">
                  <img :src="iconArrowDown" class="arrow-icon" />
                </div>
              </div>
              <div class="dropdown__list" v-show="dropdowns.tipoLogradouro">
                <div
                  v-for="item in dominios.tiposLogradouro"
                  :key="item.value"
                  class="dropdown__option"
                  @click="selectOption('tipoLogradouro', addressForm, 'tipoLogradouro', item.value)"
                >
                  {{ item.label }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="form-row">
          <div class="field">
            <label class="field__label">Logradouro</label>
            <input
              type="text"
              class="input"
              placeholder="Ex: Rua das Flores"
              v-model="addressForm.logradouro"
            />
          </div>
          <div class="field" style="flex: 0 0 100px">
            <label class="field__label">Número</label>
            <input type="text" class="input" placeholder="Ex: 25" v-model="addressForm.numero" />
          </div>
        </div>

        <div class="form-row">
          <div class="field">
            <label class="field__label">Bairro</label>
            <input type="text" class="input" v-model="addressForm.bairro" />
          </div>
          <div class="field">
            <label class="field__label">Cidade</label>
            <input type="text" class="input" v-model="addressForm.nomeCidade" />
          </div>
        </div>

        <div class="form-row">
          <div class="field">
            <label class="field__label">Estado</label>
            <div class="dropdown" :class="{ 'dropdown--open': dropdowns.nomeEstado }">
              <div class="dropdown__header" @click.stop="toggleDropdown('nomeEstado')">
                <span
                  class="dropdown__selected"
                  :class="{ 'dropdown__selected--placeholder': !addressForm.nomeEstado }"
                >
                  {{ addressForm.nomeEstado || 'Selecione' }}
                </span>
                <div class="dropdown__icon">
                  <img :src="iconArrowDown" class="arrow-icon" />
                </div>
              </div>
              <div class="dropdown__list" v-show="dropdowns.nomeEstado">
                <div
                  v-for="item in dominios.estados"
                  :key="item.id"
                  class="dropdown__option"
                  @click="selectOption('nomeEstado', addressForm, 'nomeEstado', item.label)"
                >
                  {{ item.label }}
                </div>
              </div>
            </div>
          </div>

          <div class="field">
            <label class="field__label">País</label>
            <div class="dropdown" :class="{ 'dropdown--open': dropdowns.nomePais }">
              <div class="dropdown__header" @click.stop="toggleDropdown('nomePais')">
                <span
                  class="dropdown__selected"
                  :class="{ 'dropdown__selected--placeholder': !addressForm.nomePais }"
                >
                  {{ addressForm.nomePais || 'Selecione' }}
                </span>
                <div class="dropdown__icon">
                  <img :src="iconArrowDown" class="arrow-icon" />
                </div>
              </div>
              <div class="dropdown__list" v-show="dropdowns.nomePais">
                <div
                  v-for="item in dominios.paises"
                  :key="item.id"
                  class="dropdown__option"
                  @click="selectOption('nomePais', addressForm, 'nomePais', item.label)"
                >
                  {{ item.label }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="field">
          <label class="field__label">CEP</label>
          <input
            type="text"
            class="input"
            placeholder="00000-000"
            v-model="addressForm.cep"
            @input="addressForm.cep = normalizeCEP($event.target.value)"
          />
        </div>

        <div class="field--textarea">
          <label class="field__label">Observação (Opcional)</label>
          <div class="input-container--scroll">
            <textarea
              class="input--textarea"
              placeholder="Insira a observação"
              v-model="addressForm.observacoes"
            ></textarea>
          </div>
        </div>

        <div class="form-row form-actions" style="margin-top: 16px">
          <button
            type="button"
            @click="closeAddressForm"
            class="btn btn--sm btn--white-secondary btn-auto"
            :disabled="isLoading"
          >
            Cancelar
          </button>
          <button
            type="button"
            @click="saveAddress"
            class="btn btn--sm btn--secondary btn-auto"
            :disabled="isLoading"
          >
            <img :src="iconSaveWhite" alt="" class="btn-icon" />
            {{ isLoading ? 'Salvando...' : 'Salvar endereço' }}
          </button>
        </div>
      </div>
    </div>

    <div class="modal-overlay" :class="{ 'modal-overlay--open': activeModal === 'deleteConfirm' }">
      <div class="modal-box">
        <div class="modal__icon modal__icon--danger">
          <img :src="iconAlertRed" alt="Atenção" />
        </div>
        <h2 class="modal__title">Excluir endereço?</h2>
        <p class="modal__description">
          Você está prestes a excluir o endereço cadastrado. Essa ação não poderá ser desfeita.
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
        <h2 class="modal__title">Endereço excluído!</h2>
        <p class="modal__description">O endereço cadastrado foi excluído com sucesso.</p>
        <div class="modal__footer">
          <button type="button" class="btn btn--lg btn--success" @click="closeModal">Fechar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'

import { DominioController } from '../../controllers/shared/dominio.controller'
import { EnderecoController } from '../../controllers/cliente/endereco.controller'
import { normalizeCEP } from '../../utils/masks.ts'

import iconEdit from '../../assets/icons/edit-secondary.svg'
import iconTrash from '../../assets/icons/trash-danger.svg'
import iconAddWhite from '../../assets/icons/add-white.svg'
import iconSaveWhite from '../../assets/icons/save-white.svg'
import iconArrowDown from '../../assets/icons/arrow-down-secondary.svg'
import iconAlertRed from '../../assets/icons/modal-error.svg'
import iconCheckGreen from '../../assets/icons/modal-success.svg'

const isLoading = ref(false)
const activeModal = ref(null)
const addressToDelete = ref(null)

const showModal = (modalName) => {
  activeModal.value = modalName
}

const closeModal = () => {
  activeModal.value = null
  addressToDelete.value = null
}

const dominios = reactive({
  tiposResidencia: [],
  tiposEndereco: [],
  tiposLogradouro: [],
  estados: [],
  paises: [],
})

const getLabel = (array, valueOrId) => {
  if (!array || array.length === 0 || !valueOrId) return ''
  const item = array.find((i) => i.value === valueOrId || i.id === valueOrId)
  return item ? item.label : valueOrId
}

const dropdowns = reactive({
  tipoResidencia: false,
  tipoEndereco: false,
  tipoLogradouro: false,
  nomeEstado: false,
  nomePais: false,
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

const isAddressFormOpen = ref(false)
const editingAddressId = ref(null)
const addresses = ref([])

const fetchAddresses = async () => {
  try {
    const result = await EnderecoController.list()
    if (result.success && result.data) {
      addresses.value = result.data.map((addr) => ({
        ...addr,
        nomeCidade: addr.cidade?.nome || '',
        nomeEstado: addr.cidade?.estado?.nome || '',
        nomePais: addr.cidade?.estado?.pais?.nome || '',
      }))
    }
  } catch (error) {
    console.error('Erro ao buscar endereços:', error)
  }
}

onMounted(async () => {
  try {
    const result = await DominioController.getAll()
    if (result.success && result.data) {
      if (result.data.tiposResidencia) dominios.tiposResidencia = result.data.tiposResidencia
      if (result.data.tiposEndereco) dominios.tiposEndereco = result.data.tiposEndereco
      if (result.data.tiposLogradouro) dominios.tiposLogradouro = result.data.tiposLogradouro
      if (result.data.estados) dominios.estados = result.data.estados
      if (result.data.paises) dominios.paises = result.data.paises
    }

    await fetchAddresses()
  } catch (error) {
    console.error('Erro na requisição inicial:', error)
  }
})

const addressForm = reactive({
  nomeIdentificacao: '',
  tipoResidencia: '',
  tipoEndereco: '',
  tipoLogradouro: '',
  logradouro: '',
  numero: '',
  bairro: '',
  nomeCidade: '',
  nomeEstado: '',
  nomePais: '',
  cep: '',
  observacoes: '',
})

const resetAddressForm = () => {
  Object.keys(addressForm).forEach((k) => (addressForm[k] = ''))
  editingAddressId.value = null
}

const openAddressForm = () => {
  resetAddressForm()
  isAddressFormOpen.value = true
}

const closeAddressForm = () => {
  isAddressFormOpen.value = false
  resetAddressForm()
}

const saveAddress = async () => {
  if (!addressForm.nomeIdentificacao || !addressForm.logradouro) {
    return alert('Preencha os dados obrigatórios do endereço!')
  }

  isLoading.value = true
  try {
    let result
    if (editingAddressId.value) {
      result = await EnderecoController.update(editingAddressId.value, addressForm)
    } else {
      result = await EnderecoController.create(addressForm)
    }

    if (result.success) {
      await fetchAddresses()
      closeAddressForm()
    } else {
      alert(result.message || 'Erro ao salvar o endereço.')
    }
  } catch (error) {
    console.error('Erro ao salvar endereço', error)
    alert('Erro inesperado no servidor.')
  } finally {
    isLoading.value = false
  }
}

const editAddress = (addr) => {
  editingAddressId.value = addr.id
  Object.assign(addressForm, addr)
  isAddressFormOpen.value = true
}

const openDeleteModal = (id) => {
  addressToDelete.value = id
  showModal('deleteConfirm')
}

const confirmDelete = async () => {
  if (!addressToDelete.value) return

  isLoading.value = true
  try {
    const result = await EnderecoController.remove(addressToDelete.value)

    if (result.success) {
      addresses.value = addresses.value.filter((a) => a.id !== addressToDelete.value)
      showModal('deleteSuccess')
    } else {
      alert(result.message || 'Erro ao excluir endereço.')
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
/* ================= ENDEREÇOS ================= */
.form-title {
  margin: 0 0 32px 0;
}

.mt-24 {
  margin-top: 24px;
}

.mb-24 {
  margin-bottom: 24px;
}

/* ================= GRID DE ENDEREÇOS ================= */
.address-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  width: 100%;
}

.address-card {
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

.address-text {
  margin: 0;
  line-height: 1.5;
}

/* Ações do Card (Lápis e Lixeira) */
.address-actions {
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
.address-form-card {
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
  .address-grid {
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
