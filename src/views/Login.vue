<template>
  <main class="login-main">
    <section class="login-section-content">
      <div class="login-container">
        <header class="login-header">
          <h1 class="fw-semibold size-20">Login</h1>
        </header>

        <form @submit.prevent="handleLogin" class="login-form">
          <div class="inputs-group">
            <div class="field">
              <div class="field__label-container">
                <label class="field__label" for="emailInput">E-mail</label>
              </div>
              <input
                id="emailInput"
                type="email"
                class="input"
                placeholder="seu@email.com"
                required
                v-model="email"
              />
            </div>

            <div class="field">
              <div class="field__label-container">
                <label class="field__label" for="passwordInput">Senha</label>
              </div>

              <div class="input-group">
                <input
                  :type="isPasswordVisible ? 'text' : 'password'"
                  id="passwordInput"
                  class="input input--password"
                  placeholder="Digite sua senha"
                  required
                  v-model="senha"
                />
                <button type="button" class="btn-eye" @click="togglePassword">
                  <img
                    :src="isPasswordVisible ? iconEyeOn : iconEyeOff"
                    :alt="isPasswordVisible ? 'Esconder senha' : 'Mostrar senha'"
                  />
                </button>
              </div>
            </div>
          </div>

          <button type="submit" class="btn btn--lg btn--primary" :disabled="isLoading">
            {{ isLoading ? 'Entrando...' : 'Entrar' }}
          </button>

          <div class="login-footer">
            <span class="fw-regular size-12 neutral-60"> Ainda não possui uma conta? </span>
            <a href="/cadastro" class="login-footer__link fw-semibold size-12 primary-100">
              Cadastre-se
            </a>
          </div>
        </form>
      </div>
    </section>

    <section class="login-section-image"></section>
  </main>

  <div
    class="modal-overlay"
    :class="{ 'modal-overlay--open': isModalOpen }"
    @click.self="closeModal"
  >
    <div class="modal-box login-modal-box">
      <div class="modal__icon modal__icon--danger">
        <img src="../assets/icons/warning-danger.svg" alt="Erro" class="icon icon--lg" />
      </div>

      <h2 class="modal__title">Não foi possível entrar</h2>
      <p class="modal__description login-modal-text">
        {{ errorMessage }}
      </p>

      <div class="modal__footer">
        <button type="button" @click="closeModal" class="btn btn--lg btn--danger">
          Tentar novamente
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { AuthController } from '../controllers/cliente/auth.controller.ts'
import { getApiErrorMessage } from '../utils/http-errors.ts'

import iconEyeOn from '../assets/icons/eye-on-secondary.svg'
import iconEyeOff from '../assets/icons/eye-off-secondary.svg'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const senha = ref('')
const isLoading = ref(false)
const isPasswordVisible = ref(false)
const isModalOpen = ref(false)
const errorMessage = ref('')

const togglePassword = () => {
  isPasswordVisible.value = !isPasswordVisible.value
}
const closeModal = () => {
  isModalOpen.value = false
}
const openModal = (msg) => {
  errorMessage.value = msg
  isModalOpen.value = true
}

const handleLogin = async () => {
  closeModal()
  isLoading.value = true

  try {
    const result = await AuthController.login({
      email: email.value,
      senha: senha.value,
    })

    console.log('Resultado do Controller no Login.vue:', result)

    if (result.success) {
      authStore.setToken(result.data.token)
      authStore.setUser(result.data.usuario)

      router.push(result.redirectTo)
      return
    }

    openModal(result.message)
  } catch (error) {
    openModal(getApiErrorMessage(error))
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
/* O "scoped" garante que este CSS afete APENAS o login, não vazando pro resto do site */
.login-main {
  display: flex;
  width: 100%;
  min-height: 100vh;
}

.login-section-content {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  background-color: var(--white);
}

.login-section-image {
  flex: 1;
  background-image: url('../assets/img/login-bg.png');
  background-position: center;
  background-repeat: no-repeat;
  background-size: cover;
}

.login-container {
  display: flex;
  flex-direction: column;
  width: 100%; /* Mudança: Garante que vai se adaptar à tela */
  max-width: 411px; /* Mudança: Mantém o tamanho máximo no PC que você queria */
  /* Removi a altura fixa (height) para o conteúdo ditar a altura naturalmente */
  padding: 0 24px; /* Mudança: Cria um espaço lateral para o conteúdo não grudar nas bordas no celular */
}

.login-header {
  margin-bottom: 60px;
  text-align: center;
}

.login-form {
  display: flex;
  flex-direction: column;
}

.inputs-group {
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 24px;
  margin-bottom: 60px;
}

.login-footer {
  margin-top: 24px;
  text-align: center;
}

.login-footer__link {
  margin-left: 4px;
  text-decoration: none;
}

.login-modal-box {
  max-width: 470px;
  width: 90%; /* Mudança: Impede o modal de quebrar em telas pequenas */
}

.login-modal-text {
  max-width: 320px;
}

/* ======================================================== */
/* MEDIA QUERIES - Regras ativadas apenas em telas pequenas */
/* ======================================================== */
@media (max-width: 768px) {
  .login-section-image {
    display: none; /* Esconde a imagem lateral para o formulário ocupar 100% da tela */
  }

  .login-header {
    margin-bottom: 40px; /* Reduz um pouco o espaçamento gigante para economizar espaço no celular */
  }

  .inputs-group {
    margin-bottom: 40px;
  }
}
</style>
