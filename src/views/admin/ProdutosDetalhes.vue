<template>
  <div class="admin-container">
    <button type="button" class="btn-voltar" @click="voltar">
      <img
        src="/src/assets/icons/arrow-left-secondary.svg"
        alt="Voltar"
        style="width: 16px; height: 16px"
      />
      Voltar
    </button>

    <div v-if="loadingGlobal" class="text-center py-5 neutral-80 size-16">
      Carregando dados do produto...
    </div>

    <div v-else>
      <header
        class="admin-header"
        style="display: flex; justify-content: space-between; align-items: flex-end"
      >
        <div class="header-info">
          <h1 class="fw-semibold size-24 primary-100">Detalhes do produto</h1>
          <p class="fw-regular size-14 neutral-80">
            {{
              isEditing
                ? `Editando os dados do produto #${produtoOriginal?.codigo}.`
                : `Visualize os dados do produto #${produtoOriginal?.codigo}.`
            }}
          </p>
        </div>

        <div class="header-actions" v-show="!isEditing">
          <button
            type="button"
            class="btn btn--lg btn--primary"
            @click="ativarModoEdicao"
            style="width: max-content; padding: 0 24px"
          >
            Editar produto
          </button>
        </div>
      </header>

      <form
        class="create-form-container"
        :class="{ 'readonly-mode': !isEditing }"
        @submit.prevent="salvarEdicao"
      >
        <section class="form-card">
          <h2 class="fw-semibold size-18 neutral-100 form-card__title">Dados do produto</h2>

          <div class="form-grid">
            <div class="field col-span-2">
              <div class="field__label-container">
                <label class="field__label">Nome do produto</label>
              </div>
              <input type="text" class="input" v-model="form.nome" :disabled="!isEditing" />
            </div>

            <div class="field">
              <div class="field__label-container">
                <label class="field__label">Categoria(s)</label>
              </div>
              <div
                class="dropdown-multi"
                :class="{ 'dropdown-multi--open': dropdownsAbertos.categorias }"
              >
                <div class="dropdown-multi__selection" @click.stop="toggleDropdown('categorias')">
                  <div
                    v-for="cat in form.categoriasSelecionadas"
                    :key="cat.id"
                    class="tag size-12 neutral-80 fw-medium"
                  >
                    {{ cat.nome || cat.descricao || cat.label }}
                    <span class="tag-fechar" @click.stop="removerCategoria(cat.id)">x</span>
                  </div>

                  <input
                    type="text"
                    class="dropdown-multi__input"
                    placeholder="Selecione..."
                    :disabled="!isEditing"
                    readonly
                    v-if="form.categoriasSelecionadas.length === 0"
                  />
                  <div class="dropdown-multi__icon-wrapper dropdown__icon">
                    <img src="/src/assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
                  </div>
                </div>
                <div class="dropdown-multi__list" v-show="dropdownsAbertos.categorias">
                  <div
                    v-for="cat in dominios.categoriasProduto"
                    :key="cat.id"
                    class="dropdown-multi__option dropdown__option"
                    :class="{ 'is-selected': isCategoriaSelecionada(cat.id) }"
                    @click.stop="toggleCategoria(cat)"
                  >
                    <div class="checkmark"></div>
                    <span>{{ cat.nome || cat.descricao || cat.label }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="field">
              <div class="field__label-container">
                <label class="field__label">Grupo de precificação</label>
              </div>
              <div class="dropdown" :class="{ 'dropdown--open': dropdownsAbertos.precificacao }">
                <div class="dropdown__header" @click.stop="toggleDropdown('precificacao')">
                  <span
                    class="dropdown__selected"
                    :class="{ 'dropdown__selected--placeholder': !form.grupoPrecificacaoId }"
                  >
                    {{ form.grupoPrecificacaoLabel }}
                  </span>
                  <div class="dropdown__icon">
                    <img src="/src/assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
                  </div>
                </div>
                <div class="dropdown__list" v-show="dropdownsAbertos.precificacao">
                  <div
                    v-for="grupo in dominios.gruposPrecificacao"
                    :key="grupo.id"
                    class="dropdown__option"
                    @click="selecionarPrecificacao(grupo)"
                  >
                    {{ grupo.label || grupo.nome || grupo.descricao }}
                  </div>
                </div>
              </div>
            </div>

            <div class="field">
              <div class="field__label-container">
                <label class="field__label">Tipo de Pet</label>
              </div>
              <div class="dropdown" :class="{ 'dropdown--open': dropdownsAbertos.tipoPet }">
                <div class="dropdown__header" @click.stop="toggleDropdown('tipoPet')">
                  <span
                    class="dropdown__selected"
                    :class="{ 'dropdown__selected--placeholder': !form.tipoPet }"
                  >
                    {{ form.tipoPetLabel }}
                  </span>
                  <div class="dropdown__icon">
                    <img src="/src/assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
                  </div>
                </div>
                <div class="dropdown__list" v-show="dropdownsAbertos.tipoPet">
                  <div
                    v-for="tipo in dominios.tiposPet"
                    :key="tipo.id || tipo.value"
                    class="dropdown__option"
                    @click="selecionarTipoPet(tipo)"
                  >
                    {{ tipo.label || tipo.nome || tipo.descricao }}
                  </div>
                </div>
              </div>
            </div>

            <div class="field">
              <div class="field__label-container">
                <label class="field__label">Código de barras</label>
              </div>
              <input type="text" class="input" v-model="form.codigoBarras" :disabled="!isEditing" />
            </div>

            <div class="field">
              <div class="field__label-container">
                <label class="field__label">Material</label>
              </div>
              <input type="text" class="input" v-model="form.material" :disabled="!isEditing" />
            </div>

            <div class="field">
              <div class="field__label-container">
                <label class="field__label">Cor</label>
              </div>
              <input type="text" class="input" v-model="form.cor" :disabled="!isEditing" />
            </div>

            <div class="field col-span-2">
              <div class="field__label-container">
                <label class="field__label">Produto Perecível? (Controla Validade)</label>
              </div>
              <label class="switch-container" style="margin-top: 8px">
                <input
                  type="checkbox"
                  class="switch-input"
                  v-model="form.controlaValidade"
                  :disabled="!isEditing"
                />
                <span class="switch-track"></span>
              </label>
            </div>

            <div class="field col-span-2">
              <div class="field__label-container">
                <label class="field__label">Descrição</label>
              </div>
              <div class="input-container--scroll">
                <textarea
                  class="input input--textarea"
                  v-model="form.descricao"
                  :disabled="!isEditing"
                ></textarea>
              </div>
            </div>
          </div>

          <div
            style="
              margin: 32px 0 12px 0;
              border-top: 1px solid var(--neutral-20);
              padding-top: 24px;
            "
          >
            <label class="field__label">
              Imagem do produto <span class="primary-80">(PNG)</span>
            </label>
          </div>

          <div class="upload-container">
            <input
              type="file"
              ref="inputImagem"
              accept="image/png"
              hidden
              @change="handleFileSelect"
            />

            <div class="upload-dropzone" v-show="!imagemPreviewUrl" @click="acionarUpload">
              <div class="upload-icon-wrapper">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--primary-100)"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
                </svg>
              </div>
              <p class="fw-medium size-16 neutral-100">Clique ou arraste uma imagem PNG</p>
              <button
                type="button"
                class="btn btn--sm btn--white-primary border-primary"
                style="width: max-content; padding: 0 24px"
              >
                Selecionar imagem
              </button>
            </div>

            <div class="upload-preview" v-show="imagemPreviewUrl" style="display: flex">
              <div class="preview-image-container">
                <img :src="imagemPreviewUrl" alt="Preview" />
              </div>
              <div class="preview-info">
                <div style="display: flex; flex-direction: column">
                  <span class="fw-medium size-14 neutral-100">
                    {{ arquivoNome }}
                  </span>
                  <span class="fw-regular size-12 neutral-60">Imagem atual do produto</span>
                </div>
                <button
                  type="button"
                  class="btn-remove-img danger"
                  id="editBtnRemoverImagem"
                  @click="removerImagem"
                >
                  Remover
                </button>
              </div>
            </div>
          </div>
        </section>

        <div
          class="form-actions"
          v-show="isEditing"
          style="justify-content: flex-end; gap: 16px; margin-top: 24px; margin-bottom: 40px"
          :style="{ display: isEditing ? 'flex' : 'none' }"
        >
          <button
            type="button"
            class="btn btn--lg btn--white-primary border-primary"
            style="width: 140px"
            @click="tentarCancelarEdicao"
            :disabled="isSaving"
          >
            Cancelar
          </button>
          <button
            type="submit"
            class="btn btn--lg btn--primary"
            style="width: max-content; padding: 0 24px; gap: 8px"
            :disabled="isSaving"
          >
            <img src="/src/assets/icons/save-white.svg" class="icon icon--sm" v-if="!isSaving" />
            {{ isSaving ? 'Salvando...' : 'Salvar alterações' }}
          </button>
        </div>
      </form>
    </div>
  </div>

  <div
    class="modal-overlay"
    :class="{ 'modal-overlay--open': showModalCancelWarning }"
    @click.self="showModalCancelWarning = false"
  >
    <div class="modal-box">
      <div class="modal__icon modal__icon--warning">
        <img
          src="/src/assets/icons/modal-alert.svg"
          alt="Atenção"
          onerror="this.style.display = 'none'"
        />
      </div>

      <h2 class="modal__title">Atenção!</h2>
      <p class="modal__description" style="max-width: 90%">
        Caso volte, as informações que você preencheu não serão salvas. Tem certeza que deseja
        voltar?
      </p>

      <footer class="modal__footer w-100" style="margin-top: 16px">
        <button
          type="button"
          class="btn btn--lg"
          style="
            background-color: transparent;
            border: 1px solid var(--warning);
            color: var(--warning);
          "
          @click="showModalCancelWarning = false"
        >
          Cancelar
        </button>
        <button
          type="button"
          class="btn btn--lg"
          style="background-color: var(--warning); color: white; border: none"
          @click="confirmarCancelamento"
        >
          Confirmar
        </button>
      </footer>
    </div>
  </div>

  <div class="modal-overlay" :class="{ 'modal-overlay--open': showModalSaveSuccess }">
    <div class="modal-box">
      <div class="modal__icon modal__icon--success">
        <img
          src="/src/assets/icons/modal-success.svg"
          alt="Sucesso"
          onerror="this.style.display = 'none'"
        />
      </div>

      <h2 class="modal__title">Dados alterados!</h2>
      <p class="modal__description">Seus dados foram alterados com sucesso.</p>

      <footer class="modal__footer w-100" style="margin-top: 16px">
        <button type="button" class="btn btn--lg btn--success" @click="fecharModalSucesso">
          Voltar
        </button>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { ProdutoAdminController } from '@/controllers/admin/produto.controller'
import { DominioController } from '@/controllers/shared/dominio.controller'

const route = useRoute()
const router = useRouter()
const produtoId = route.params.id as string

const loadingGlobal = ref(false)
const isEditing = ref(false)
const isSaving = ref(false)
const produtoOriginal = ref<any>(null)

const showModalCancelWarning = ref(false)
const showModalSaveSuccess = ref(false)

const dominios = reactive({
  categoriasProduto: [] as any[],
  gruposPrecificacao: [] as any[],
  tiposPet: [] as any[],
})

const form = reactive({
  nome: '',
  codigoBarras: '',
  material: '',
  cor: '',
  descricao: '',
  grupoPrecificacaoId: '',
  grupoPrecificacaoLabel: 'Selecione',
  tipoPet: '',
  tipoPetLabel: 'Selecione',
  controlaValidade: false,
  categoriasSelecionadas: [] as any[],
})

const dropdownsAbertos = reactive({
  precificacao: false,
  tipoPet: false,
  categorias: false,
})

const fecharDropdownsGlobais = () => {
  dropdownsAbertos.precificacao = false
  dropdownsAbertos.tipoPet = false
  dropdownsAbertos.categorias = false
}

const toggleDropdown = (tipo: 'precificacao' | 'tipoPet' | 'categorias') => {
  if (!isEditing.value) return
  dropdownsAbertos[tipo] = !dropdownsAbertos[tipo]
}
const inputImagem = ref<HTMLInputElement | null>(null)
const fileUpload = ref<File | null>(null)
const imagemPreviewUrl = ref('')
const arquivoNome = ref('')

onMounted(async () => {
  window.addEventListener('click', fecharDropdownsGlobais)

  if (!produtoId) {
    alert('ID do produto não informado.')
    router.push('/admin/produtos/listagem')
    return
  }

  loadingGlobal.value = true

  const resDominios = await DominioController.getAll()
  if (resDominios.success && resDominios.data) {
    dominios.categoriasProduto = resDominios.data.categoriasProduto || []
    dominios.gruposPrecificacao = resDominios.data.gruposPrecificacao || []
    dominios.tiposPet = resDominios.data.tiposPet || []
  }

  const resProduto = await ProdutoAdminController.getById(produtoId)
  if (!resProduto.success) {
    alert('Erro ao carregar produto.')
    router.push('/admin/produtos/listagem')
    return
  }

  produtoOriginal.value = resProduto.data
  preencherFormulario(produtoOriginal.value)

  loadingGlobal.value = false
})

onUnmounted(() => {
  window.removeEventListener('click', fecharDropdownsGlobais)
  if (imagemPreviewUrl.value && fileUpload.value) {
    URL.revokeObjectURL(imagemPreviewUrl.value)
  }
})

const voltar = () => {
  if (isEditing.value) {
    showModalCancelWarning.value = true
  } else {
    router.push('/admin/produtos/listagem')
  }
}

const tentarCancelarEdicao = () => {
  showModalCancelWarning.value = true
}

const confirmarCancelamento = () => {
  showModalCancelWarning.value = false
  desativarModoEdicao()
}

const preencherFormulario = (dados: any) => {
  form.nome = dados.nome || ''
  form.codigoBarras = dados.codigoBarras || ''
  form.material = dados.material || ''
  form.cor = dados.cor || ''
  form.descricao = dados.descricao || ''
  form.controlaValidade = !!dados.controlaValidade

  form.categoriasSelecionadas = Array.isArray(dados.categorias) ? [...dados.categorias] : []

  form.grupoPrecificacaoId = dados.grupoPrecificacaoId || ''
  const grupoEncontrado = dominios.gruposPrecificacao.find(
    (g: any) => String(g.id) === String(dados.grupoPrecificacaoId),
  )
  form.grupoPrecificacaoLabel = grupoEncontrado
    ? grupoEncontrado.label || grupoEncontrado.nome || grupoEncontrado.descricao
    : dados.grupoPrecificacaoId || 'Selecione'

  form.tipoPet = dados.tipoPet || ''
  const tipoEncontrado = dominios.tiposPet.find(
    (t: any) => String(t.id || t.value) === String(dados.tipoPet),
  )
  form.tipoPetLabel = tipoEncontrado
    ? tipoEncontrado.label || tipoEncontrado.nome || tipoEncontrado.descricao
    : dados.tipoPet || 'Selecione'

  if (dados.imagemUrlCompleta || dados.urlImagem) {
    imagemPreviewUrl.value = dados.imagemUrlCompleta || dados.urlImagem
    arquivoNome.value = dados.urlImagem || 'imagem_cadastrada.png'
  } else {
    imagemPreviewUrl.value = ''
    arquivoNome.value = ''
  }
  fileUpload.value = null
}

const ativarModoEdicao = () => {
  isEditing.value = true
}

const desativarModoEdicao = () => {
  isEditing.value = false
  preencherFormulario(produtoOriginal.value)
}

const selecionarPrecificacao = (grupo: any) => {
  if (!isEditing.value) return
  form.grupoPrecificacaoId = grupo.id || grupo.value
  form.grupoPrecificacaoLabel = grupo.label || grupo.nome || grupo.descricao
  dropdownsAbertos.precificacao = false
}

const selecionarTipoPet = (tipo: any) => {
  if (!isEditing.value) return
  form.tipoPet = tipo.id || tipo.value
  form.tipoPetLabel = tipo.label || tipo.nome || tipo.descricao
  dropdownsAbertos.tipoPet = false
}

const isCategoriaSelecionada = (id: number) => {
  return form.categoriasSelecionadas.some((c: any) => c.id === id)
}

const toggleCategoria = (cat: any) => {
  if (!isEditing.value) return
  const index = form.categoriasSelecionadas.findIndex((c: any) => c.id === cat.id)
  if (index > -1) {
    form.categoriasSelecionadas.splice(index, 1)
  } else {
    form.categoriasSelecionadas.push(cat)
  }
}

const removerCategoria = (id: number) => {
  if (!isEditing.value) return
  form.categoriasSelecionadas = form.categoriasSelecionadas.filter((c: any) => c.id !== id)
}

const acionarUpload = () => {
  if (isEditing.value && inputImagem.value) {
    inputImagem.value.click()
  }
}

const handleFileSelect = (event: Event) => {
  if (!isEditing.value) return
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    const file = target.files[0]
    if (file) {
      fileUpload.value = file
      arquivoNome.value = file.name
      imagemPreviewUrl.value = URL.createObjectURL(file)
    }
  }
}

const removerImagem = () => {
  if (!isEditing.value) return
  fileUpload.value = null
  if (inputImagem.value) inputImagem.value.value = ''
  imagemPreviewUrl.value = ''
  arquivoNome.value = ''
}

const salvarEdicao = async () => {
  if (form.categoriasSelecionadas.length === 0) {
    alert('Selecione pelo menos uma categoria.')
    return
  }

  isSaving.value = true

  const payload = {
    nome: form.nome,
    codigoBarras: form.codigoBarras,
    material: form.material,
    cor: form.cor,
    descricao: form.descricao,
    grupoPrecificacaoId: form.grupoPrecificacaoId,
    tipoPet: form.tipoPet,
    controlaValidade: form.controlaValidade,
    categoriaIds: form.categoriasSelecionadas.map((c: any) => c.id),
    urlImagem: produtoOriginal.value.urlImagem,
  }

  const resUpdate = await ProdutoAdminController.update(produtoId, payload, fileUpload.value)

  isSaving.value = false

  if (resUpdate.success) {
    produtoOriginal.value = resUpdate.data
    showModalSaveSuccess.value = true
  } else {
    alert(resUpdate.message || 'Erro ao salvar o produto.')
  }
}

const fecharModalSucesso = () => {
  showModalSaveSuccess.value = false
  desativarModoEdicao()
}
</script>

<style scoped>
.admin-container {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32px;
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

.create-form-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  margin-top: 40px;
}

.form-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  background-color: var(--white);
  border: 1px solid var(--neutral-20);
  border-radius: 12px;
  padding: 32px;
  box-sizing: border-box;
}

.form-card__title {
  margin: 0 0 24px 0;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px 16px;
}

.col-span-2 {
  grid-column: span 2;
}

.border-primary {
  border: 1px solid var(--primary-100) !important;
}

.input--textarea {
  min-height: 120px;
  resize: vertical;
  width: 100%;
  padding: 12px;
  font-family: inherit;
  border: 1px solid var(--neutral-40);
  border-radius: 8px;
  box-sizing: border-box;
}

/* ==========================================
   DROPDOWNS
========================================== */
.dropdown {
  position: relative;
  width: 100%;
}
.dropdown__header {
  height: 44px;
  padding: 0 16px;
  border: 1px solid var(--neutral-40);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  background-color: var(--white);
}
.dropdown__selected {
  font-size: 14px;
  color: var(--neutral-100);
}
.dropdown__selected--placeholder {
  color: var(--neutral-60);
}
.dropdown__icon {
  transition: transform 0.2s;
}
.dropdown--open .dropdown__icon {
  transform: rotate(180deg);
}
.dropdown__list {
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  background-color: var(--white);
  border: 1px solid var(--neutral-40);
  border-radius: 8px;
  margin-top: 4px;
  z-index: 100;
  max-height: 200px;
  overflow-y: auto;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}
.dropdown__option {
  padding: 12px 16px;
  font-size: 14px;
  color: var(--neutral-100);
  cursor: pointer;
}
.dropdown__option:hover {
  background-color: var(--white-gray);
}

/* ==========================================
   DROPDOWN MULTI (Categorias) E TAGS
========================================== */
.dropdown-multi {
  position: relative;
  width: 100%;
}
.dropdown-multi__selection {
  min-height: 44px;
  padding: 8px 36px 8px 16px;
  border: 1px solid var(--neutral-40);
  border-radius: 8px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  cursor: pointer;
  background-color: var(--white);
  position: relative;
}
.dropdown-multi__input {
  border: none;
  outline: none;
  background: transparent;
  font-size: 14px;
  color: var(--neutral-100);
  flex: 1;
  min-width: 100px;
  cursor: pointer;
}
.dropdown-multi__icon-wrapper {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s;
}
.dropdown-multi--open .dropdown-multi__icon-wrapper {
  transform: translateY(-50%) rotate(180deg);
}
.dropdown-multi__list {
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  background-color: var(--white);
  border: 1px solid var(--neutral-40);
  border-radius: 8px;
  margin-top: 4px;
  z-index: 100;
  max-height: 200px;
  overflow-y: auto;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}
.dropdown-multi__option {
  padding: 12px 16px;
  font-size: 14px;
  color: var(--neutral-100);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
}
.dropdown-multi__option:hover {
  background-color: var(--white-gray);
}

.dropdown-multi__option .checkmark {
  width: 16px;
  height: 16px;
  border: 1px solid var(--neutral-40);
  border-radius: 4px;
  position: relative;
}
.dropdown-multi__option.is-selected .checkmark {
  background-color: var(--primary-100);
  border-color: var(--primary-100);
}
.dropdown-multi__option.is-selected .checkmark::after {
  content: '';
  position: absolute;
  left: 4px;
  top: 1px;
  width: 4px;
  height: 8px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.tag {
  display: inline-flex;
  align-items: center;
  background-color: var(--white-gray);
  border: 1px solid var(--neutral-20);
  padding: 4px 8px;
  border-radius: 4px;
}
.tag-fechar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  margin-left: 6px;
  border-radius: 50%;
  background-color: var(--neutral-40);
  color: var(--white);
  font-size: 10px;
  cursor: pointer;
}
.tag-fechar:hover {
  background-color: var(--danger);
}

/* ==========================================
   ESTILO DO BOTÃO SWITCH
========================================== */
.switch-container {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
  margin: 0;
}
.switch-input {
  opacity: 0;
  width: 0;
  height: 0;
}
.switch-track {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--neutral-40, #ccc);
  transition: 0.3s;
  border-radius: 24px;
}
.switch-track:before {
  position: absolute;
  content: '';
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}
.switch-input:checked + .switch-track {
  background-color: #38a169;
}
.switch-input:checked + .switch-track:before {
  transform: translateX(20px);
}

/* ==========================================
   ÁREA DE UPLOAD
========================================== */
.upload-container {
  width: 100%;
}

.upload-dropzone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 200px;
  background-color: var(--white);
  border: 2px dashed var(--secondary-40);
  border-radius: 12px;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
}
.upload-dropzone:hover {
  background-color: var(--hoover-campo);
  border-color: var(--primary-100);
}

.upload-icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  background-color: var(--secondary-20);
  border-radius: 50%;
  margin-bottom: 8px;
}

.upload-preview {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 400px;
  border: 1px solid var(--neutral-20);
  border-radius: 12px;
  overflow: hidden;
}

.preview-image-container {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 200px;
  background-color: var(--white-gray);
  border-bottom: 1px solid var(--neutral-20);
}

.preview-image-container img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.preview-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background-color: var(--white);
}

.btn-remove-img {
  display: flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: none;
  cursor: pointer;
  font-family: var(--font-family-base);
  font-size: 14px;
  font-weight: var(--font-medium);
  transition: opacity 0.2s;
  color: var(--danger);
}
.btn-remove-img:hover {
  opacity: 0.8;
}

/* ==========================================
   ESTILOS ESPECÍFICOS DO MODO LEITURA (READONLY)
========================================== */
.readonly-mode .input,
.readonly-mode .input--textarea,
.readonly-mode .dropdown__header,
.readonly-mode .dropdown-multi__selection {
  background-color: var(--white-gray) !important;
  color: var(--neutral-60) !important;
  border-color: var(--neutral-20) !important;
  pointer-events: none;
  cursor: not-allowed;
}

.readonly-mode .tag-fechar {
  display: none !important;
}

.readonly-mode .dropdown__icon {
  display: none !important;
}

.btn-voltar {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: transparent;
  border: none;
  color: var(--primary-100);
  font-weight: var(--font-medium);
  font-size: 14px;
  cursor: pointer;
  padding: 0;
  margin-bottom: 16px;
  transition: opacity 0.2s;
}

.btn-voltar:hover {
  opacity: 0.7;
}

.readonly-mode #editBtnRemoverImagem {
  display: none !important;
}

.readonly-mode .switch-container {
  pointer-events: none;
  opacity: 0.6;
}

.text-center {
  text-align: center;
}
.py-5 {
  padding-top: 40px;
  padding-bottom: 40px;
}
.w-100 {
  width: 100%;
}
</style>
