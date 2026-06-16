<template>
  <div class="rankings-page" v-if="!isLoadingGlobal">
    <div class="back-container" @click="voltar" style="cursor: pointer">
      <img src="../../assets/icons/arrow-left-secondary.svg" alt="Voltar" />
      <span class="fw-regular size-16 secondary-100">Voltar</span>
    </div>

    <header class="rankings-header">
      <div class="header-info">
        <h1 class="fw-semibold size-24 primary-100">Rankings</h1>
        <p class="fw-regular size-14 neutral-80" v-if="!isEditing">
          Visualize os rankings de compra e edite quando quiser.
        </p>
        <p class="fw-regular size-14 neutral-80" v-else>
          Edite os rankings de compra do seu sistema.
        </p>
      </div>

      <div class="header-actions" v-if="!isEditing">
        <button type="button" class="btn btn--lg btn--primary btn-edit" @click="iniciarEdicao">
          <img src="../../assets/icons/edit-white.svg" alt="Editar" class="icon--sm" />
          Editar rankings
        </button>
      </div>
    </header>

    <div v-if="rankings.length === 0" class="empty-state text-center mt-40">
      <p class="size-16 neutral-80">Nenhum ranking configurado no sistema.</p>
    </div>

    <section v-else class="rankings-grid">
      <article v-for="ranking in rankings" :key="ranking.id" class="ranking-card">
        <div class="medal-wrapper">
          <img
            :src="obterIconeMedalha(ranking.descricao)"
            :alt="ranking.descricao"
            class="medal-img"
          />
        </div>

        <div class="ranking-info">
          <h2 class="fw-medium size-16 primary-100 mb-8">
            Upgrade - Ranking {{ ranking.descricao }}
          </h2>
          <div class="field">
            <label class="field__label">Compras necessárias para upgrade</label>
            <input
              type="number"
              class="input"
              v-model.number="ranking.comprasNecessarias"
              :readonly="!isEditing"
              :class="{ 'input--readonly': !isEditing }"
              placeholder="Insira"
              min="0"
            />
          </div>
        </div>
      </article>
    </section>

    <div class="edit-actions" v-if="isEditing">
      <button
        type="button"
        class="btn btn--lg btn--white-primary border-primary"
        @click="abrirModalCancelar"
        :disabled="isSaving"
      >
        Cancelar
      </button>
      <button
        type="button"
        class="btn btn--lg btn--primary"
        @click="salvarAlteracoes"
        :disabled="isSaving"
      >
        {{ isSaving ? 'Salvando...' : 'Salvar alterações' }}
      </button>
    </div>

    <div class="modal-overlay" :class="{ 'modal-overlay--open': isCancelModalOpen }">
      <div class="modal-box">
        <div class="modal__icon modal__icon--warning">
          <img src="../../assets/icons/modal-alert.svg" alt="Atenção" />
        </div>
        <h2 class="modal__title">Atenção!</h2>
        <p class="modal__description">
          Caso volte, as informações que você preencheu não serão salvas. Tem certeza que deseja
          voltar?
        </p>
        <div class="modal__footer">
          <button
            type="button"
            class="btn btn--lg btn--warning-soft"
            @click="isCancelModalOpen = false"
          >
            Cancelar
          </button>
          <button type="button" class="btn btn--lg btn--warning" @click="confirmarCancelamento">
            Confirmar
          </button>
        </div>
      </div>
    </div>

    <div class="modal-overlay" :class="{ 'modal-overlay--open': isSuccessModalOpen }">
      <div class="modal-box">
        <div class="modal__icon modal__icon--success">
          <img src="../../assets/icons/modal-success.svg" alt="Sucesso" />
        </div>
        <h2 class="modal__title">Dados alterados!</h2>
        <p class="modal__description">Seus dados foram alterados com sucesso.</p>
        <div class="modal__footer">
          <button type="button" class="btn btn--lg btn--success" @click="fecharModalSucesso">
            Voltar
          </button>
        </div>
      </div>
    </div>
  </div>

  <div v-else style="display: flex; align-items: center; justify-content: center; height: 60vh">
    <p class="size-16 neutral-80">Carregando rankings...</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { RankingController } from '../../controllers/admin/ranking.controller.ts'

import iconMedalDiamond from '../../assets/icons/medal-diamond.svg'
import iconMedalGold from '../../assets/icons/medal-gold.svg'
import iconMedalSilver from '../../assets/icons/medal-silver.svg'
import iconMedalBronze from '../../assets/icons/medal-bronze.svg'

const router = useRouter()

const isLoadingGlobal = ref(true)
const isEditing = ref(false)
const isSaving = ref(false)

const rankings = ref([])
let backupRankings = []

const isCancelModalOpen = ref(false)
const isSuccessModalOpen = ref(false)

onMounted(async () => {
  await carregarRankings()
})

const carregarRankings = async () => {
  isLoadingGlobal.value = true
  try {
    const result = await RankingController.list()
    if (result.success && result.data) {
      rankings.value = result.data.sort((a, b) => b.comprasNecessarias - a.comprasNecessarias)
    }
  } catch (error) {
    console.error('Erro ao carregar rankings:', error)
  } finally {
    isLoadingGlobal.value = false
  }
}
const iniciarEdicao = () => {
  backupRankings = JSON.parse(JSON.stringify(rankings.value))
  isEditing.value = true
}

const abrirModalCancelar = () => {
  isCancelModalOpen.value = true
}

const confirmarCancelamento = () => {
  rankings.value = JSON.parse(JSON.stringify(backupRankings))
  isCancelModalOpen.value = false
  isEditing.value = false
}

const salvarAlteracoes = async () => {
  isSaving.value = true
  try {
    const promises = rankings.value.map((ranking) => {
      return RankingController.update(ranking.id, {
        descricao: ranking.descricao,
        comprasNecessarias: ranking.comprasNecessarias,
      })
    })

    await Promise.all(promises)

    isEditing.value = false
    isSuccessModalOpen.value = true

    backupRankings = JSON.parse(JSON.stringify(rankings.value))
  } catch (error) {
    console.error('Erro ao salvar rankings:', error)
    alert('Ocorreu um erro ao salvar os rankings.')
  } finally {
    isSaving.value = false
  }
}

const fecharModalSucesso = () => {
  isSuccessModalOpen.value = false
}

const voltar = () => {
  router.back()
}

const obterIconeMedalha = (descricao) => {
  if (!descricao) return iconMedalBronze
  const desc = descricao.toLowerCase()

  if (desc.includes('diamante')) return iconMedalDiamond
  if (desc.includes('ouro')) return iconMedalGold
  if (desc.includes('prata')) return iconMedalSilver
  if (desc.includes('bronze')) return iconMedalBronze

  return iconMedalBronze
}
</script>

<style scoped>
.rankings-page {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 1200px;
  gap: 32px;
  margin-top: 48px;
}

.back-container {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: -16px;
  transition: opacity 0.2s;
}
.back-container:hover {
  opacity: 0.7;
}

.rankings-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.header-info h1,
.header-info p {
  margin: 0;
  line-height: 1.2;
}

.btn-edit {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 24px;
}

/* ====== GRID DE RANKINGS ====== */
.rankings-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  width: 100%;
}

.ranking-card {
  display: flex;
  align-items: center;
  gap: 24px;
  border: 1px solid var(--neutral-20);
  border-radius: 16px;
  padding: 32px 24px;
  background-color: var(--white);
  box-sizing: border-box;
}

.medal-wrapper {
  width: 80px;
  height: 80px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.medal-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.ranking-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* Comportamento visual do input no modo readonly */
.input--readonly {
  background-color: var(--white);
  border-color: var(--neutral-20);
  color: var(--neutral-80);
  cursor: default;
}
.input--readonly:focus {
  border-color: var(--neutral-20);
  outline: none;
  box-shadow: none;
}

/* ====== AÇÕES DE EDIÇÃO ====== */
.edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 16px;
}

.border-primary {
  border: 1px solid var(--primary-100);
}

.mb-8 {
  margin-bottom: 8px;
}
.mt-40 {
  margin-top: 40px;
}
.text-center {
  text-align: center;
}

/* ====== MODAIS GLOBAIS ====== */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s ease;
}

.modal-overlay--open {
  opacity: 1;
  pointer-events: auto;
}

.modal-box {
  background-color: var(--white);
  border-radius: 24px;
  padding: 32px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 24px;
  width: 480px;
  max-width: 90%;
}

.modal__icon--warning {
  width: 56px;
  height: 56px;
  background-color: var(--warning-soft);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal__icon--warning img {
  width: 24px;
  height: 24px;
  object-fit: contain;
}

.modal__icon--success {
  width: 56px;
  height: 56px;
  background-color: var(--success-soft);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal__icon--success img {
  width: 24px;
  height: 24px;
  object-fit: contain;
}

.modal__title {
  margin: 0;
  line-height: 1.2;
}

.modal__description {
  margin: 0;
  line-height: 1.5;
  color: var(--neutral-80);
}

.modal__footer {
  display: flex;
  flex-direction: row;
  gap: 16px;
  width: 100%;
  margin-top: 8px;
}

.modal__footer .btn {
  flex: 1;
}

/* Responsividade */
@media (max-width: 992px) {
  .rankings-grid {
    grid-template-columns: 1fr;
  }
}
</style>
