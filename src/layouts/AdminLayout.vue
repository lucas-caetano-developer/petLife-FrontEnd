<template>
  <div class="admin-layout-body">
    <nav class="admin-sidebar" id="sidebarAdmin">
      <div class="admin-sidebar__logo">
        <img
          src="../assets/img/logo-variant.png"
          alt="PetLife Logo Admin"
          class="admin-sidebar__logo-full"
        />
        <img
          src="../assets/img/logo-icone.png"
          alt="PetLife Ícone"
          class="admin-sidebar__logo-icon"
        />
      </div>

      <ul class="admin-sidebar__menu">
        <li class="admin-sidebar__item">
          <router-link to="/admin/dashboard" custom v-slot="{ isActive, navigate }">
            <a
              @click="navigate"
              class="admin-sidebar__link"
              :class="{ 'admin-sidebar__item--active': isActive }"
            >
              <div class="admin-sidebar__icon">
                <img
                  :src="
                    isActive
                      ? '/src/assets/icons/analisy-primary.svg'
                      : '/src/assets/icons/analisy-white.svg'
                  "
                  class="icon icon--lg admin-sidebar__img-icon"
                  alt="Dashboard"
                />
              </div>
              <span class="admin-sidebar__text fw-medium size-16">Dashboard</span>
            </a>
          </router-link>
        </li>

        <li class="admin-sidebar__item">
          <router-link to="/admin/clientes/listagem" custom v-slot="{ isActive, navigate }">
            <a
              @click="navigate"
              class="admin-sidebar__link"
              :class="{ 'admin-sidebar__item--active': isActive }"
            >
              <div class="admin-sidebar__icon">
                <img
                  :src="
                    isActive
                      ? '/src/assets/icons/users-primary.svg'
                      : '/src/assets/icons/users-white.svg'
                  "
                  class="icon icon--lg admin-sidebar__img-icon"
                  alt="Clientes"
                />
              </div>
              <span class="admin-sidebar__text fw-medium size-16">Clientes</span>
            </a>
          </router-link>
        </li>

        <li class="admin-sidebar__item">
          <router-link to="/admin/produtos/listagem" custom v-slot="{ isActive, navigate }">
            <a
              @click="navigate"
              class="admin-sidebar__link"
              :class="{ 'admin-sidebar__item--active': isActive }"
            >
              <div class="admin-sidebar__icon">
                <img
                  :src="
                    isActive
                      ? '/src/assets/icons/shop-check-primary.svg'
                      : '/src/assets/icons/shop-check-white.svg'
                  "
                  class="icon icon--lg admin-sidebar__img-icon"
                  alt="Produtos"
                />
              </div>
              <span class="admin-sidebar__text fw-medium size-16">Produtos</span>
            </a>
          </router-link>
        </li>

        <li class="admin-sidebar__item">
          <router-link to="/admin/estoque/listagem" custom v-slot="{ isActive, navigate }">
            <a
              @click="navigate"
              class="admin-sidebar__link"
              :class="{ 'admin-sidebar__item--active': isActive }"
            >
              <div class="admin-sidebar__icon">
                <img
                  :src="
                    isActive
                      ? '/src/assets/icons/box-primary.svg'
                      : '/src/assets/icons/box-white.svg'
                  "
                  class="icon icon--lg admin-sidebar__img-icon"
                  alt="Estoque"
                />
              </div>
              <span class="admin-sidebar__text fw-medium size-16">Estoque</span>
            </a>
          </router-link>
        </li>

        <li class="admin-sidebar__item">
          <router-link to="/admin/pedidos/listagem" custom v-slot="{ isActive, navigate }">
            <a
              @click="navigate"
              class="admin-sidebar__link"
              :class="{ 'admin-sidebar__item--active': isActive }"
            >
              <div class="admin-sidebar__icon">
                <img
                  :src="
                    isActive
                      ? '/src/assets/icons/dollar-primary.svg'
                      : '/src/assets/icons/dollar-white.svg'
                  "
                  class="icon icon--lg admin-sidebar__img-icon"
                  alt="Pedidos"
                />
              </div>
              <span class="admin-sidebar__text fw-medium size-16">Pedidos</span>
            </a>
          </router-link>
        </li>

        <li class="admin-sidebar__item">
          <router-link to="/admin/cupons/listagem" custom v-slot="{ isActive, navigate }">
            <a
              @click="navigate"
              class="admin-sidebar__link"
              :class="{ 'admin-sidebar__item--active': isActive }"
            >
              <div class="admin-sidebar__icon">
                <img
                  :src="
                    isActive
                      ? '/src/assets/icons/cupons-primary.svg'
                      : '/src/assets/icons/cupons-white.svg'
                  "
                  class="icon icon--lg admin-sidebar__img-icon"
                  alt="Cupons"
                />
              </div>
              <span class="admin-sidebar__text fw-medium size-16">Cupons</span>
            </a>
          </router-link>
        </li>

        <li class="admin-sidebar__item">
          <router-link to="/admin/dominios" custom v-slot="{ isActive, navigate }">
            <a
              @click="navigate"
              class="admin-sidebar__link"
              :class="{ 'admin-sidebar__item--active': isActive }"
            >
              <div class="admin-sidebar__icon">
                <img
                  :src="
                    isActive
                      ? '/src/assets/icons/world-primary.svg'
                      : '/src/assets/icons/world-white.svg'
                  "
                  class="icon icon--lg admin-sidebar__img-icon"
                  alt="Dominios"
                />
              </div>
              <span class="admin-sidebar__text fw-medium size-16">Dominios</span>
            </a>
          </router-link>
        </li>
      </ul>

      <hr class="admin-sidebar__divider" />

      <div class="admin-sidebar__footer">
        <div class="admin-sidebar__item admin-sidebar__item--logout" @click="handleLogout">
          <a class="admin-sidebar__link">
            <div class="admin-sidebar__icon">
              <img
                src="/src/assets/icons/exit-white.svg"
                class="icon icon--lg admin-sidebar__img-icon"
                alt="Sair da conta"
              />
            </div>
            <span class="admin-sidebar__text fw-medium size-16">Sair da conta</span>
          </a>
        </div>
      </div>
    </nav>

    <main id="admin-content">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const handleLogout = () => {
  authStore.logout()
  router.push('/')
}
</script>

<style scoped>

.admin-layout-body {
  --admin-sidebar-width-collapsed: 80px;
  --admin-sidebar-width-expanded: 260px;

  display: flex;
  min-height: 100vh;
  margin: 0;
  background-color: #f4f6f8; /* Cor de fundo do painel */
}

/* CONTAINER PRINCIPAL DAS TELAS */
#admin-content {
  width: calc(100% - var(--admin-sidebar-width-collapsed));
  margin-left: var(--admin-sidebar-width-collapsed);
  padding: 32px;
  box-sizing: border-box;
  transition:
    margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* O SEGREDO DA EXPANSÃO: Quando a sidebar sofre hover, empurra o main */
.admin-sidebar:hover ~ #admin-content {
  width: calc(100% - var(--admin-sidebar-width-expanded));
  margin-left: var(--admin-sidebar-width-expanded);
}

/* BARRA LATERAL (SIDEBAR) */
.admin-sidebar {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 2000;
  display: flex;
  flex-direction: column;
  width: var(--admin-sidebar-width-collapsed);
  height: 100vh;
  background-color: var(--primary-100, #0056b3); /* Cor principal do admin */
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow-x: hidden;
}

.admin-sidebar:hover {
  width: var(--admin-sidebar-width-expanded);
}

/* LOGO MÁGICO (Alterna entre ícone e versão full) */
.admin-sidebar__logo {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 80px;
  flex-shrink: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  position: relative;
}

.admin-sidebar__logo-full {
  opacity: 0;
  position: absolute;
  transition: opacity 0.3s ease;
  max-width: 140px;
}

.admin-sidebar__logo-icon {
  opacity: 1;
  position: absolute;
  transition: opacity 0.3s ease;
  max-width: 40px;
}

.admin-sidebar:hover .admin-sidebar__logo-full {
  opacity: 1;
}

.admin-sidebar:hover .admin-sidebar__logo-icon {
  opacity: 0;
}

/* MENUS E ITENS */
.admin-sidebar__menu {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  margin: 24px 0;
  padding: 0;
  list-style: none;
}

.admin-sidebar__item {
  display: flex;
  align-items: center;
  width: 100%;
  cursor: pointer;
}

.admin-sidebar__link {
  display: flex;
  align-items: center;
  width: 100%;
  height: 56px;
  padding-left: 0;
  gap: 20px;
  text-decoration: none;
}

.admin-sidebar__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--admin-sidebar-width-collapsed);
  flex-shrink: 0;
}

.admin-sidebar__text {
  color: var(--white, #ffffff);
  white-space: nowrap;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.admin-sidebar:hover .admin-sidebar__text {
  opacity: 1;
}

/* EFEITOS DE HOVER E ATIVO */
.admin-sidebar__item:not(.admin-sidebar__item--active):hover .admin-sidebar__link {
  background-color: rgba(255, 255, 255, 0.1);
}

.admin-sidebar__link.admin-sidebar__item--active {
  background-color: var(--white, #ffffff);
  border-radius: 8px 0 0 8px;
  margin-left: 8px;
  width: calc(100% - 8px);
}

.admin-sidebar__link.admin-sidebar__item--active .admin-sidebar__text {
  color: var(--primary-100, #0056b3);
  font-weight: 600;
}

/* RODAPÉ E DIVISOR */
.admin-sidebar__divider {
  border: 0;
  height: 1px;
  background-color: rgba(255, 255, 255, 0.1);
  margin: 0 16px;
}

.admin-sidebar__footer {
  padding: 16px 0;
}

.admin-sidebar__item--logout:hover .admin-sidebar__link {
  background-color: rgba(255, 60, 60, 0.1); /* Um feedback avermelhado sutil no botão Sair */
}
</style>
