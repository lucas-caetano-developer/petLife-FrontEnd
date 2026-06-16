<template>
  <main class="perfil-content">
    <header class="perfil-head">
      <div class="perfil-greetings">
        <h2 class="fw-bold size-24 primary-100">Perfil</h2>
        <span class="fw-regular size-14 neutral-80" v-if="usuario">Olá {{ usuario.nome }}.</span>
      </div>

      <div
        class="perfil-badge"
        v-if="usuario && usuario.ranking"
        :title="'Cliente ' + usuario.ranking"
      >
        <img :src="rankingIcon" :alt="'Medalha ' + usuario.ranking" />
      </div>
    </header>

    <hr class="perfil-divider" />

    <section class="perfil-body">
      <aside class="perfil-sidebar">
        <nav class="sidebar-nav">
          <router-link
            v-for="tab in tabs"
            :key="tab.id"
            :to="tab.route"
            custom
            v-slot="{ isActive, navigate, href }"
          >
            <a
              :href="href"
              class="nav-item"
              :class="{ 'nav-item--active': isActive }"
              @click="navigate"
            >
              <img
                :src="isActive ? tab.iconActive : tab.iconDefault"
                :alt="tab.label"
                class="nav-icon"
              />
              <span class="fw-regular size-16 neutral-80">{{ tab.label }}</span>
            </a>
          </router-link>
        </nav>
      </aside>

      <section class="perfil-main">
        <router-view />
      </section>
    </section>
  </main>
</template>

<script setup>
import { computed } from 'vue'

import { useAuthStore } from '../../stores/auth'

const authStore = useAuthStore()

const usuario = computed(() => authStore.user || {})

import iconMedalDiamond from '../../assets/icons/medal-diamond.svg'
import iconMedalGold from '../../assets/icons/medal-gold.svg'
import iconMedalSilver from '../../assets/icons/medal-silver.svg'
import iconMedalBronze from '../../assets/icons/medal-bronze.svg'

const rankingIcon = computed(() => {
  if (!usuario.value || !usuario.value.ranking) return iconMedalBronze 
  const rank = usuario.value.ranking.toLowerCase()
  switch (rank) {
    case 'diamante':
      return iconMedalDiamond
    case 'ouro':
      return iconMedalGold
    case 'prata':
      return iconMedalSilver
    case 'bronze':
    default:
      return iconMedalBronze
  }
})

import iconUserGray from '../../assets/icons/user-neutral.svg'
import iconTicketGray from '../../assets/icons/coupon-neutral.svg'
import iconMapPinGray from '../../assets/icons/map-neutral.svg'
import iconCreditCardGray from '../../assets/icons/card-neutral.svg'
import iconLockGray from '../../assets/icons/password-neutral.svg'

import iconUserBlue from '../../assets/icons/user-primary-select.svg'
import iconTicketBlue from '../../assets/icons/coupon-primary-select.svg'
import iconMapPinBlue from '../../assets/icons/map-primary-select.svg'
import iconCreditCardBlue from '../../assets/icons/card-primary-select.svg'
import iconLockBlue from '../../assets/icons/password-primary-select.svg'

const tabs = [
  {
    id: 'dados',
    label: 'Meus dados',
    iconDefault: iconUserGray,
    iconActive: iconUserBlue,
    route: '/cliente/perfil/dados',
  },
  {
    id: 'enderecos',
    label: 'Endereços',
    iconDefault: iconMapPinGray,
    iconActive: iconMapPinBlue,
    route: '/cliente/perfil/enderecos',
  },
  {
    id: 'cartoes',
    label: 'Cartões',
    iconDefault: iconCreditCardGray,
    iconActive: iconCreditCardBlue,
    route: '/cliente/perfil/cartoes',
  },
  {
    id: 'cupons',
    label: 'Meus cupons',
    iconDefault: iconTicketGray,
    iconActive: iconTicketBlue,
    route: '/cliente/perfil/cupons',
  },
  {
    id: 'senha',
    label: 'Alterar senha',
    iconDefault: iconLockGray,
    iconActive: iconLockBlue,
    route: '/cliente/perfil/senha',
  },
]
</script>

<style scoped>
/* Container Pai da Tela */
.perfil-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 128px;
}

/* ================= CABEÇALHO ================= */
.perfil-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 40px;
}

.perfil-greetings {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.perfil-greetings h2,
.perfil-greetings span {
  margin: 0;
  line-height: 1.2;
}

.perfil-badge {
  display: flex;
  align-items: center;
  gap: 8px;
}

.perfil-badge img {
  width: 48px;
  height: 48px;
  object-fit: contain;
}

/* Divisória Horizontal */
.perfil-divider {
  border: none;
  border-top: 1px solid var(--neutral-20);
  margin: 24px 0 40px 0;
  width: 100%;
}

/* ================= CORPO (Sidebar + Dinâmico) ================= */
.perfil-body {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 40px;
}

/* ================= SIDEBAR ================= */
.perfil-sidebar {
  width: 240px;
  flex-shrink: 0;
  border-right: 1px solid var(--neutral-20);
  padding-right: 24px;
  min-height: 400px;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  padding-left: 12px;
  border-left: 2px solid transparent;
  transition: all 0.2s ease;
}

.nav-item img {
  width: 20px;
  height: 20px;
  object-fit: contain;
}

/* Estado Ativo do Menu */
.nav-item--active {
  border-left-color: var(--primary-100);
}

.nav-item--active span {
  color: var(--primary-100) !important;
  font-weight: 600 !important;
}

.nav-item:hover:not(.nav-item--active) {
  opacity: 0.7;
}

/* ================= CONTAINER DINÂMICO ================= */
.perfil-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 400px;
}
</style>
