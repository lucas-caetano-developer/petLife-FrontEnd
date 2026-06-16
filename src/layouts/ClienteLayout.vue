<template>
  <div class="cliente-layout-body">
    <nav class="navbar">
      <div class="nav-logo">
        <img src="../assets/img/logo-main.png" alt="PetLife Logo" />
      </div>

      <ul class="nav-links">
        <li class="nav-item">
          <router-link to="/cliente/home" custom v-slot="{ isActive, navigate }">
            <a @click="navigate" class="nav-link size-16 fw-medium" :class="{ active: isActive }">
              <img
                :src="
                  isActive
                    ? '/src/assets/icons/home-primary-select.svg'
                    : '/src/assets/icons/home-neutral.svg'
                "
                class="icon icon--lg nav-icon"
                alt="Home"
              />
              Home
            </a>
          </router-link>
        </li>

        <li class="nav-item">
          <router-link to="/cliente/loja" custom v-slot="{ isActive, navigate }">
            <a @click="navigate" class="nav-link size-16 fw-medium" :class="{ active: isActive }">
              <img
                :src="
                  isActive
                    ? '/src/assets/icons/store-primary-select.svg'
                    : '/src/assets/icons/store-neutral.svg'
                "
                class="icon icon--lg nav-icon"
                alt="Loja"
              />
              Loja
            </a>
          </router-link>
        </li>

        <li class="nav-item">
          <router-link to="/cliente/meus-pedidos" custom v-slot="{ isActive, navigate }">
            <a @click="navigate" class="nav-link size-16 fw-medium" :class="{ active: isActive }">
              <img
                :src="
                  isActive
                    ? '/src/assets/icons/shop-primary-select.svg'
                    : '/src/assets/icons/shop-neutral.svg'
                "
                class="icon icon--lg nav-icon"
                alt="Meus pedidos"
              />
              Meus pedidos
            </a>
          </router-link>
        </li>

        <li class="nav-item">
          <router-link to="/cliente/cupons" custom v-slot="{ isActive, navigate }">
            <a @click="navigate" class="nav-link size-16 fw-medium" :class="{ active: isActive }">
              <img
                :src="
                  isActive
                    ? '/src/assets/icons/coupon-primary-select.svg'
                    : '/src/assets/icons/coupon-neutral.svg'
                "
                class="icon icon--lg nav-icon"
                alt="Cupons"
              />
              Cupons
            </a>
          </router-link>
        </li>
      </ul>

      <div class="nav-group-right">
        <div class="input-group--search search-bar">
          <input
            type="text"
            class="input input--search"
            placeholder="Pesquisar produtos..."
            v-model="textoBusca"
            @keyup.enter="pesquisar"
          />
          <div class="icon-search nav-search-btn" style="cursor: pointer" @click="pesquisar">
            <img src="../assets/icons/search-secondary.svg" alt="Buscar" />
          </div>
        </div>

        <div class="nav-actions">
          <router-link to="/cliente/notificacoes" custom v-slot="{ isActive, navigate }">
            <a
              @click="navigate"
              class="nav-action-btn"
              :class="{ active: isActive }"
              title="Notificações"
            >
              <img
                :src="
                  isActive
                    ? '/src/assets/icons/notification-primary-select.svg'
                    : '/src/assets/icons/notification-neutral.svg'
                "
                class="icon icon--lg nav-icon"
                alt="Notificações"
              />
            </a>
          </router-link>

          <router-link to="/cliente/carrinho" custom v-slot="{ isActive, navigate }">
            <a
              @click="navigate"
              class="nav-action-btn"
              :class="{ active: isActive }"
              title="Carrinho"
            >
              <img
                :src="
                  isActive
                    ? '/src/assets/icons/cart-primary-select.svg'
                    : '/src/assets/icons/cart-neutral.svg'
                "
                class="icon icon--lg nav-icon"
                alt="Carrinho"
              />
              <span class="cart-badge" v-if="cartStore.totalItens > 0">{{
                cartStore.totalItens
              }}</span>
            </a>
          </router-link>

          <router-link to="/cliente/perfil" custom v-slot="{ isActive, navigate }">
            <a
              @click="navigate"
              class="nav-action-btn"
              :class="{ active: isActive }"
              title="Meu Perfil"
            >
              <img
                :src="
                  isActive
                    ? '/src/assets/icons/user-primary-select.svg'
                    : '/src/assets/icons/user-neutral.svg'
                "
                class="icon icon--lg nav-icon"
                alt="Meu Perfil"
              />
            </a>
          </router-link>
        </div>
      </div>
    </nav>

    <main id="cliente-content">
      <router-view />
    </main>

    <footer class="footer">
      <div class="footer__container">
        <div class="footer__logo">
          <img src="../assets/img/logo-main.png" alt="PetLife Logo" width="167" height="55" />
        </div>
        <div class="footer__cnpj">
          <p class="fw-semibold size-16 footer__title">CNPJ</p>
          <p class="fw-regular size-16 footer__text">12.345.678/0001-95</p>
        </div>
        <div class="footer__contact">
          <p class="fw-semibold size-16 footer__title">Contatos de suporte</p>
          <div class="footer__contact-row">
            <p class="fw-regular size-16 footer__text">email@email.com</p>
          </div>
        </div>
      </div>
    </footer>

    <ChatBot v-if="mostrarChatBot" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useCartStore } from '../stores/cartStore.ts'

import ChatBot from '../views/cliente/ChatBot.vue'

const router = useRouter()
const route = useRoute()
const textoBusca = ref('')

const cartStore = useCartStore()

const pesquisar = () => {
  if (!textoBusca.value.trim()) return
  router.push({ name: 'loja', query: { q: textoBusca.value.trim() } })
}

const mostrarChatBot = computed(() => {
  const rotasPermitidas = ['home', 'loja', 'produto-detalhes']
  return rotasPermitidas.includes(route.name)
})
</script>

<style scoped>
.cliente-layout-body {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  margin: 0;
  background-color: var(--white);
}

#cliente-content {
  flex: 1;
  box-sizing: border-box;
  padding: 68px 0 0 0;
}

.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  width: 100%;
  height: 68px;
  padding: 12px 60px;
  background-color: var(--white);
  border-bottom: 1px solid var(--neutral-20);
  box-sizing: border-box;
}

.nav-logo {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
}

.nav-logo img {
  display: block;
  width: auto;
  max-height: 44px;
}

.nav-links {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 32px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: var(--neutral-60);
  transition: color 0.2s;
  cursor: pointer;
  height: 68px;
}

.nav-link.active {
  color: var(--primary-100);
  border-bottom: 2px solid var(--primary-100);
}

.nav-group-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.search-bar {
  width: 300px;
}

.nav-actions {
  display: flex;
  gap: 12px;
}

.nav-action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--neutral-20);
  border-radius: 8px;
  position: relative;
  transition: all 0.2s;
  cursor: pointer;
}

.nav-action-btn.active {
  border: 2px solid var(--primary-100);
  background-color: var(--white-gray);
}

.cart-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  background-color: var(--danger);
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 10px;
}

.footer {
  display: flex;
  align-items: center;
  width: 100%;
  height: 95px;
  margin-top: auto;
  padding: 0 5%;
  background-color: var(--white-gray);
}

.footer__container {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 80px;
  width: 100%;
  max-width: 1600px;
  margin: 0 auto;
}
</style>
