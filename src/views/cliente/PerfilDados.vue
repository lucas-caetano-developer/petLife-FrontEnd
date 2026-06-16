<template>
  <div @click="closeAllDropdowns">
    <h3 class="fw-bold size-20 neutral-100 form-title">Meus dados</h3>

    <form
      @submit.prevent="salvarDados"
      class="perfil-form"
      :class="{ 'perfil-form--edit': isEditing }"
    >
      <div class="field">
        <div class="field__label-container">
          <label class="field__label">Nome completo</label>
        </div>
        <input type="text" class="input input-dado" v-model="form.nome" :readonly="!isEditing" />
      </div>

      <div class="form-row">
        <div class="field form-col">
          <div class="field__label-container">
            <label class="field__label">Data de nascimento</label>
          </div>
          <input
            type="text"
            class="input input-dado"
            v-model="form.dataNascimento"
            @input="form.dataNascimento = normalizeDate($event.target.value)"
            :readonly="!isEditing"
          />
        </div>

        <div class="field form-col">
          <div class="field__label-container">
            <label class="field__label">Gênero</label>
          </div>

          <input
            v-if="!isEditing"
            type="text"
            class="input input-dado"
            :value="getLabel(dominios.generos, form.genero) || form.genero"
            readonly
          />

          <div v-else class="dropdown" :class="{ 'dropdown--open': dropdowns.genero }">
            <div class="dropdown__header" @click.stop="toggleDropdown('genero')">
              <span
                class="dropdown__selected"
                :class="{ 'dropdown__selected--placeholder': !form.genero }"
              >
                {{ getLabel(dominios.generos, form.genero) || 'Selecione' }}
              </span>
              <div class="dropdown__icon">
                <img :src="iconArrowDown" class="arrow-icon" />
              </div>
            </div>
            <div class="dropdown__list" v-show="dropdowns.genero">
              <div
                v-for="item in dominios.generos"
                :key="item.value"
                class="dropdown__option"
                @click="selectOption('genero', form, 'genero', item.value)"
              >
                {{ item.label }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="form-row phone-row">
        <div class="field field-type">
          <div class="field__label-container">
            <label class="field__label">Tipo de telefone</label>
          </div>

          <input
            v-if="!isEditing"
            type="text"
            class="input input-dado"
            :value="getLabel(dominios.tiposTelefone, form.tipoTelefone) || form.tipoTelefone"
            readonly
          />

          <div v-else class="dropdown" :class="{ 'dropdown--open': dropdowns.tipoTelefone }">
            <div class="dropdown__header" @click.stop="toggleDropdown('tipoTelefone')">
              <span
                class="dropdown__selected"
                :class="{ 'dropdown__selected--placeholder': !form.tipoTelefone }"
              >
                {{ getLabel(dominios.tiposTelefone, form.tipoTelefone) || 'Selecione' }}
              </span>
              <div class="dropdown__icon">
                <img :src="iconArrowDown" class="arrow-icon" />
              </div>
            </div>
            <div class="dropdown__list" v-show="dropdowns.tipoTelefone">
              <div
                v-for="item in dominios.tiposTelefone"
                :key="item.value"
                class="dropdown__option"
                @click="selectOption('tipoTelefone', form, 'tipoTelefone', item.value)"
              >
                {{ item.label }}
              </div>
            </div>
          </div>
        </div>

        <div class="field field-ddd">
          <div class="field__label-container">
            <label class="field__label">DDD</label>
          </div>
          <input
            type="text"
            class="input text-center input-dado"
            v-model="form.ddd"
            @input="form.ddd = onlyNumbers($event.target.value).slice(0, 2)"
            :readonly="!isEditing"
          />
        </div>

        <div class="field field-number">
          <div class="field__label-container">
            <label class="field__label">Número de telefone</label>
          </div>
          <input
            type="text"
            class="input input-dado"
            v-model="form.numeroTelefone"
            @input="form.numeroTelefone = normalizePhone($event.target.value)"
            :readonly="!isEditing"
          />
        </div>
      </div>

      <div v-if="!isEditing" class="form-actions">
        <button type="button" class="btn btn--lg btn--danger btn-auto" @click="showModal('logout')">
          <img :src="iconLogoutWhite" alt="Sair" class="btn-icon" />
          Sair da conta
        </button>
        <button type="button" class="btn btn--lg btn--primary btn-auto" @click="enableEditMode">
          <img :src="iconEditWhite" alt="Editar" class="btn-icon" />
          Editar dados
        </button>
      </div>

      <div v-else class="form-actions form-actions--edit">
        <button
          type="button"
          class="btn btn--lg btn--white-secondary btn-auto"
          @click="showModal('cancelEdit')"
          :disabled="isLoading"
        >
          Cancelar
        </button>
        <button type="submit" class="btn btn--lg btn--secondary btn-auto" :disabled="isLoading">
          <img :src="iconSaveWhite" alt="Salvar" class="btn-icon" />
          {{ isLoading ? 'Salvando...' : 'Salvar alterações' }}
        </button>
      </div>
    </form>

    <div class="modal-overlay" :class="{ 'modal-overlay--open': activeModal === 'logout' }">
      <div class="modal-box">
        <div class="modal__icon modal__icon--danger">
          <img :src="iconAlertRed" alt="Alerta" />
        </div>
        <h2 class="modal__title">Sair da conta?</h2>
        <p class="modal__description">Tem certeza de que deseja sair da conta?</p>
        <div class="modal__footer">
          <button type="button" class="btn btn--lg btn--danger-soft" @click="closeModal">
            Cancelar
          </button>
          <button type="button" class="btn btn--lg btn--danger" @click="handleLogout">
            Sair da conta
          </button>
        </div>
      </div>
    </div>

    <div class="modal-overlay" :class="{ 'modal-overlay--open': activeModal === 'cancelEdit' }">
      <div class="modal-box">
        <div class="modal__icon modal__icon--warning">
          <img :src="iconWarningYellow" alt="Atenção" />
        </div>
        <h2 class="modal__title">Atenção!</h2>
        <p class="modal__description">
          Caso volte, as informações que você preencheu não serão salvas. Tem certeza que deseja
          voltar?
        </p>
        <div class="modal__footer">
          <button type="button" class="btn btn--lg btn--warning-soft" @click="closeModal">
            Cancelar
          </button>
          <button type="button" class="btn btn--lg btn--warning" @click="confirmCancelEdit">
            Confirmar
          </button>
        </div>
      </div>
    </div>

    <div class="modal-overlay" :class="{ 'modal-overlay--open': activeModal === 'successEdit' }">
      <div class="modal-box">
        <div class="modal__icon modal__icon--success">
          <img :src="iconCheckGreen" alt="Sucesso" />
        </div>
        <h2 class="modal__title">Dados alterados!</h2>
        <p class="modal__description">Seus dados foram alterados com sucesso.</p>
        <div class="modal__footer">
          <button type="button" class="btn btn--lg btn--success" @click="confirmSaveSuccess">
            Voltar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import { useAuthStore } from '../../stores/auth'
import { PerfilController } from '../../controllers/cliente/perfil.controller' 
import { normalizeDate, normalizePhone, onlyNumbers } from '../../utils/masks' 

import iconArrowDown from '../../assets/icons/arrow-down-secondary.svg'
import iconEditWhite from '../../assets/icons/edit-white.svg'
import iconLogoutWhite from '../../assets/icons/exit-white.svg'
import iconSaveWhite from '../../assets/icons/save-white.svg'
import iconAlertRed from '../../assets/icons/modal-error.svg'
import iconWarningYellow from '../../assets/icons/modal-alert.svg'
import iconCheckGreen from '../../assets/icons/modal-success.svg'

const router = useRouter()
const authStore = useAuthStore()

const isEditing = ref(false)
const isLoading = ref(false)
const activeModal = ref(null)

const dominios = reactive({
  generos: [
    { value: 'MASCULINO', label: 'Masculino' },
    { value: 'FEMININO', label: 'Feminino' },
    { value: 'OUTRO', label: 'Outro' },
    { value: 'NAO_INFORMADO', label: 'Prefiro não informar' },
  ],
  tiposTelefone: [
    { value: 'CELULAR', label: 'Celular' },
    { value: 'RESIDENCIAL', label: 'Residencial' },
    { value: 'COMERCIAL', label: 'Comercial' },
  ],
})

const getLabel = (array, valueOrId) => {
  if (!array || array.length === 0 || !valueOrId) return ''
  const item = array.find((i) => i.value === valueOrId || i.id === valueOrId)
  return item ? item.label : valueOrId
}

const form = reactive({
  nome: '',
  dataNascimento: '',
  genero: '',
  tipoTelefone: '',
  ddd: '',
  numeroTelefone: '',
})

const dropdowns = reactive({
  genero: false,
  tipoTelefone: false,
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

const formatDataParaFront = (data) => {
  if (!data) return ''
  if (data.includes('/')) return data
  const parts = data.split('T')[0].split('-')
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`
  }
  return data
}

onMounted(async () => {
  try {
    const result = await PerfilController.getMe()

    if (result.success && result.data) {
      const cliente = result.data
      form.nome = cliente.nome || ''
      form.genero = cliente.genero || ''
      form.dataNascimento = formatDataParaFront(cliente.dataNascimento)

      if (cliente.telefones && cliente.telefones.length > 0) {
        const tel = cliente.telefones[0]
        form.tipoTelefone = tel.tipoTelefone
        form.ddd = tel.ddd
        form.numeroTelefone = tel.numero
      }
    }
  } catch (error) {
    console.error('Erro ao buscar dados do perfil:', error)
  }
})

let originalData = {}

const enableEditMode = () => {
  originalData = { ...form }
  isEditing.value = true
}

const disableEditMode = () => {
  isEditing.value = false
  closeAllDropdowns()
}

const showModal = (modalName) => {
  activeModal.value = modalName
}

const closeModal = () => {
  activeModal.value = null
}

const confirmCancelEdit = () => {
  Object.assign(form, originalData) 
  closeModal()
  disableEditMode()
}

const salvarDados = async () => {
  isLoading.value = true

  try {
    
    const payload = { ...form }

    const result = await PerfilController.updateMe(payload)

    if (result.success) {

      authStore.setUser({ ...authStore.user, nome: form.nome, genero: form.genero })

      showModal('successEdit')
    } else {
      alert(result.message || 'Erro ao atualizar dados.')
    }
  } catch (error) {
    console.error('Erro ao salvar:', error)
    alert('Ocorreu um erro ao salvar suas informações.')
  } finally {
    isLoading.value = false
  }
}

const confirmSaveSuccess = () => {
  closeModal()
  disableEditMode()
}

const handleLogout = () => {
  closeModal()
  authStore.logout() 
  router.push('/') 
}
</script>

<style scoped>
.form-title {
  margin: 0 0 32px 0;
}

.perfil-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
  transition: gap 0.3s ease;
}

.perfil-form--edit {
  gap: 32px;
}

.form-row {
  display: flex;
  flex-direction: row;
  gap: 24px;
  width: 100%;
}

.form-col {
  flex: 1;
}

.phone-row .field-type {
  flex: 2;
}
.phone-row .field-ddd {
  width: 64px;
  flex-shrink: 0;
}
.phone-row .field-number {
  flex: 3;
}
.text-center {
  text-align: center;
}

/* Ações (Botões) */
.form-actions {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 16px;
}

.form-actions--edit {
  margin-top: 24px;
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
</style>
