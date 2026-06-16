<template>
  <div>
    <h3 class="fw-bold size-20 neutral-100 form-title">Alterar senha</h3>

    <form @submit.prevent="handleSave" class="perfil-form perfil-form--senha">
      <div class="field">
        <div class="field__label-container">
          <label class="field__label">Senha atual</label>
        </div>
        <div class="input-group">
          <input
            :type="showPassword.atual ? 'text' : 'password'"
            class="input input--password"
            placeholder="Insira a senha"
            v-model="form.senhaAtual"
            required
          />
          <button type="button" class="btn-eye btn-toggle-senha" @click="togglePassword('atual')">
            <img :src="showPassword.atual ? iconEyeOn : iconEyeOff" alt="Mostrar/Ocultar senha" />
          </button>
        </div>
      </div>

      <div class="form-row form-row--senha">
        <div class="field form-col">
          <div class="field__label-container">
            <label class="field__label">Nova senha</label>
          </div>
          <div class="input-group">
            <input
              :type="showPassword.nova ? 'text' : 'password'"
              class="input input--password"
              placeholder="Insira a senha"
              v-model="form.novaSenha"
              required
            />
            <button type="button" class="btn-eye btn-toggle-senha" @click="togglePassword('nova')">
              <img :src="showPassword.nova ? iconEyeOn : iconEyeOff" alt="Mostrar/Ocultar senha" />
            </button>
          </div>

          <ul class="password-requirements">
            <li class="fw-semibold size-12 primary-100">• 8 caracteres</li>
            <li class="fw-semibold size-12 primary-100">• 1 maiúscula</li>
            <li class="fw-semibold size-12 primary-100">• 1 minúscula</li>
            <li class="fw-semibold size-12 primary-100">• 1 caracter especial</li>
          </ul>
        </div>

        <div class="field form-col">
          <div class="field__label-container">
            <label class="field__label">Confirmar senha</label>
          </div>
          <div class="input-group">
            <input
              :type="showPassword.confirmar ? 'text' : 'password'"
              class="input input--password"
              placeholder="Insira a senha novamente"
              v-model="form.confirmarNovaSenha"
              required
            />
            <button
              type="button"
              class="btn-eye btn-toggle-senha"
              @click="togglePassword('confirmar')"
            >
              <img
                :src="showPassword.confirmar ? iconEyeOn : iconEyeOff"
                alt="Mostrar/Ocultar senha"
              />
            </button>
          </div>
        </div>
      </div>

      <div class="form-actions form-actions--senha">
        <button type="submit" class="btn btn--lg btn--secondary btn-auto" :disabled="isLoading">
          <img :src="iconSaveWhite" alt="Salvar" class="btn-icon" />
          {{ isLoading ? 'Alterando...' : 'Alterar senha' }}
        </button>
      </div>
    </form>

    <div class="modal-overlay" :class="{ 'modal-overlay--open': isModalOpen }">
      <div class="modal-box">
        <div class="modal__icon modal__icon--success">
          <img :src="iconCheckGreen" alt="Sucesso" />
        </div>
        <h2 class="modal__title">Senha alterada!</h2>
        <p class="modal__description">Sua senha foi alterada com sucesso.</p>
        <div class="modal__footer">
          <button type="button" class="btn btn--lg btn--success w-100" @click="closeModal">
            Entendido
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { PerfilController } from '../../controllers/cliente/perfil.controller'

import iconEyeOn from '../../assets/icons/eye-on-secondary.svg'
import iconEyeOff from '../../assets/icons/eye-off-secondary.svg'
import iconSaveWhite from '../../assets/icons/save-white.svg'
import iconCheckGreen from '../../assets/icons/modal-success.svg'

const form = reactive({
  senhaAtual: '',
  novaSenha: '',
  confirmarNovaSenha: '',
})

const showPassword = reactive({
  atual: false,
  nova: false,
  confirmar: false,
})

const isModalOpen = ref(false)
const isLoading = ref(false)

const togglePassword = (campo) => {
  showPassword[campo] = !showPassword[campo]
}

const handleSave = async () => {
  if (form.novaSenha !== form.confirmarNovaSenha) {
    alert('A nova senha e a confirmação não coincidem!')
    return
  }

  isLoading.value = true

  try {
    const result = await PerfilController.updatePassword({
      senhaAtual: form.senhaAtual,
      novaSenha: form.novaSenha,
      confirmarNovaSenha: form.confirmarNovaSenha,
    })

    if (result.success) {
      isModalOpen.value = true
    } else {
      alert(result.message || 'Erro ao alterar a senha. Verifique a senha atual e tente novamente.')
    }
  } catch (error) {
    console.error('Erro ao alterar senha:', error)
    alert('Ocorreu um erro inesperado ao alterar a senha.')
  } finally {
    isLoading.value = false
  }
}

const closeModal = () => {
  isModalOpen.value = false

  form.senhaAtual = ''
  form.novaSenha = ''
  form.confirmarNovaSenha = ''

  showPassword.atual = false
  showPassword.nova = false
  showPassword.confirmar = false
}
</script>

<style scoped>
.form-title {
  margin: 0 0 32px 0;
}

.perfil-form--senha {
  display: flex;
  flex-direction: column;
  min-height: 380px;
  gap: 24px;
}

.form-row--senha {
  display: flex;
  flex-direction: row;
  gap: 24px;
  width: 100%;
}

.form-col {
  flex: 1;
}

/* Lista de Requisitos de Senha */
.password-requirements {
  list-style: none; /* Remove as bolinhas padrão do navegador */
  padding: 0;
  margin: 8px 0 0 0; /* Espaçamento apenas em cima, colado no input */
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.password-requirements li {
  color: var(--primary-100);
}

/* Empurra a div de ações (botão) para o final do formulário */
.form-actions--senha {
  display: flex;
  justify-content: flex-end;
  margin-top: auto; /* A mágica acontece aqui: empurra pro fim */
}

/* Botões */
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

.w-100 {
  width: 100% !important;
}

/* Responsividade Básica */
@media (max-width: 768px) {
  .form-row--senha {
    flex-direction: column;
  }
}
</style>
