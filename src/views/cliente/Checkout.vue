<template>
  <div class="checkout-page" v-if="!isLoadingGlobal" @click="closeAllDropdowns">
    <div class="back-container" @click="voltarParaCarrinho">
      <img src="../../assets/icons/arrow-left-secondary.svg" alt="Voltar" />
      <span class="fw-regular size-16">Voltar para o carrinho</span>
    </div>

    <div class="checkout-content">
      <section class="checkout-main">
        <header class="checkout-header mb-4">
          <h1 class="fw-bold size-24 primary-100">Finalizar compra</h1>
          <p class="fw-regular size-14 neutral-80">Revise e confirme os detalhes da sua compra.</p>
        </header>

        <div class="card-selection mb-4">
          <h3 class="fw-bold size-16 primary-100">1. Endereço de Entrega</h3>

          <div class="address-list" v-if="!isAddressFormOpen">
            <p v-if="isLoadingEnderecos" class="size-14 neutral-80 empty-msg">
              Carregando endereços...
            </p>
            <p v-else-if="addresses.length === 0" class="size-14 danger empty-msg">
              Você precisa adicionar um endereço para entrega.
            </p>

            <div v-for="addr in addresses" :key="addr.id" class="address-item">
              <div style="display: flex; justify-content: space-between; align-items: flex-start">
                <label class="radio-label-wrapper">
                  <div class="radio-wrapper">
                    <label class="radio-container">
                      <input
                        type="radio"
                        name="address"
                        :value="addr.id"
                        v-model="enderecoSelecionado"
                        class="radio-input"
                      />
                      <span class="radio-mark"></span>
                    </label>
                  </div>
                  <div>
                    <span class="fw-bold size-14">{{ addr.nomeIdentificacao }}</span>
                    <p class="size-12 neutral-60 mt-1">
                      {{
                        getLabel(dominios.tiposLogradouro, addr.tipoLogradouro) ||
                        addr.tipoLogradouro
                      }}
                      {{ addr.logradouro }}, {{ addr.numero }}
                      <template v-if="addr.bairro"> - {{ addr.bairro }}</template>
                    </p>
                    <p class="size-12 neutral-60">
                      {{ addr.nomeCidade || addr.cidade?.nome }},
                      {{ addr.nomeEstado || addr.cidade?.estado?.nome }} - {{ addr.cep }}
                    </p>
                  </div>
                </label>

                <div class="address-item__actions" v-if="addr.isTemporario">
                  <img
                    src="../../assets/icons/edit-secondary.svg"
                    @click.stop="editAddress(addr)"
                    alt="Editar"
                  />
                  <img
                    src="../../assets/icons/trash-danger.svg"
                    @click.stop="removeAddress(addr.id)"
                    alt="Excluir"
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            v-if="!isAddressFormOpen"
            type="button"
            @click="openAddressForm"
            class="btn btn--sm btn--secondary btn--fit mt-3"
          >
            <img src="../../assets/icons/add-white.svg" alt="" v-if="false" />
            + Adicionar endereço
          </button>

          <div v-if="isAddressFormOpen" class="address-form-container">
            <h3 class="fw-bold size-16 primary-100 mb-3">
              {{ editingAddressId ? 'Editar Endereço' : 'Novo Endereço' }}
            </h3>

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
                      {{
                        getLabel(dominios.tiposResidencia, addressForm.tipoResidencia) ||
                        'Selecione'
                      }}
                    </span>
                    <div class="dropdown__icon">
                      <img src="../../assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
                    </div>
                  </div>
                  <div class="dropdown__list" v-show="dropdowns.tipoResidencia">
                    <div
                      v-for="item in dominios.tiposResidencia"
                      :key="item.value || item.id"
                      class="dropdown__option"
                      @click="
                        selectOption(
                          'tipoResidencia',
                          addressForm,
                          'tipoResidencia',
                          item.value || item.id,
                        )
                      "
                    >
                      {{ item.label || item.nome }}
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
                        {{
                          getLabel(dominios.tiposEndereco, addressForm.tipoEndereco) || 'Selecione'
                        }}
                      </span>
                      <div class="dropdown__icon">
                        <img src="../../assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
                      </div>
                    </div>
                    <div class="dropdown__list" v-show="dropdowns.tipoEndereco">
                      <div
                        v-for="item in dominios.tiposEndereco"
                        :key="item.value || item.id"
                        class="dropdown__option"
                        @click="
                          selectOption(
                            'tipoEndereco',
                            addressForm,
                            'tipoEndereco',
                            item.value || item.id,
                          )
                        "
                      >
                        {{ item.label || item.nome }}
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
                          getLabel(dominios.tiposLogradouro, addressForm.tipoLogradouro) ||
                          'Selecione'
                        }}
                      </span>
                      <div class="dropdown__icon">
                        <img src="../../assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
                      </div>
                    </div>
                    <div class="dropdown__list" v-show="dropdowns.tipoLogradouro">
                      <div
                        v-for="item in dominios.tiposLogradouro"
                        :key="item.value || item.id"
                        class="dropdown__option"
                        @click="
                          selectOption(
                            'tipoLogradouro',
                            addressForm,
                            'tipoLogradouro',
                            item.value || item.id,
                          )
                        "
                      >
                        {{ item.label || item.nome }}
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
                  <input
                    type="text"
                    class="input"
                    placeholder="Ex: 25"
                    v-model="addressForm.numero"
                  />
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
                        <img src="../../assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
                      </div>
                    </div>
                    <div class="dropdown__list" v-show="dropdowns.nomeEstado">
                      <div
                        v-for="item in dominios.estados"
                        :key="item.id || item.value"
                        class="dropdown__option"
                        @click="
                          selectOption(
                            'nomeEstado',
                            addressForm,
                            'nomeEstado',
                            item.label || item.nome,
                          )
                        "
                      >
                        {{ item.label || item.nome }}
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
                        <img src="../../assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
                      </div>
                    </div>
                    <div class="dropdown__list" v-show="dropdowns.nomePais">
                      <div
                        v-for="item in dominios.paises"
                        :key="item.id || item.value"
                        class="dropdown__option"
                        @click="
                          selectOption('nomePais', addressForm, 'nomePais', item.label || item.nome)
                        "
                      >
                        {{ item.label || item.nome }}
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

              <div
                class="checkbox-container"
                style="margin-top: 8px"
                @click="addressForm.salvarNaConta = !addressForm.salvarNaConta"
              >
                <input
                  type="checkbox"
                  :checked="addressForm.salvarNaConta"
                  class="checkbox-input"
                />
                <span class="checkmark"></span>
                <span class="size-14 neutral-80"
                  >Salvar este endereço na minha conta (Não poderá ser editado depois)</span
                >
              </div>

              <div class="form-row" style="gap: 12px; margin-top: 16px; justify-content: flex-end">
                <button
                  type="button"
                  @click="closeAddressForm"
                  class="btn btn--sm btn--white-secondary"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  @click="saveAddress"
                  class="btn btn--sm btn--primary"
                  :disabled="isSavingAddress"
                >
                  {{ isSavingAddress ? 'Salvando...' : 'Salvar' }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="card-selection mb-4">
          <h3 class="fw-bold size-16 primary-100">2. Cupons e Descontos</h3>
          <div class="coupons-wrapper" style="display: flex; gap: 32px">
            <div class="coupon-box" style="flex: 1">
              <h3 class="fw-medium size-14 neutral-100 mb-2">Cupom Promocional</h3>

              <div
                class="input-group"
                v-if="!resumoSessao.cupomPromocional"
                style="display: flex; gap: 8px"
              >
                <input
                  type="text"
                  v-model="inputCupomPromocional"
                  class="input"
                  style="text-transform: uppercase"
                  placeholder="Digite o código"
                />
                <button
                  type="button"
                  class="btn btn--sm btn--primary"
                  style="width: 100px"
                  @click="aplicarCupomPromocional"
                  :disabled="isApplyingCupom || !inputCupomPromocional"
                >
                  {{ isApplyingCupom ? '...' : 'Aplicar' }}
                </button>
              </div>

              <div v-else class="applied-coupon-card">
                <div class="d-flex align-items-center gap-2">
                  <img
                    src="../../assets/icons/correct-white.svg"
                    class="icon--sm"
                    style="
                      filter: brightness(0) saturate(100%) invert(38%) sepia(87%) saturate(415%)
                        hue-rotate(85deg) brightness(97%) contrast(92%);
                    "
                  />
                  <span class="fw-medium size-14 success"
                    >{{ resumoSessao.cupomPromocional.codigo }} aplicado!</span
                  >
                </div>
                <button class="btn-text-action danger mt-1" @click="removerCupomPromocional">
                  Remover
                </button>
              </div>
            </div>

            <div class="coupon-box" style="flex: 1">
              <h3 class="fw-medium size-14 neutral-100 mb-2">Cupom de Troca</h3>
              <div class="input-group" style="display: flex; gap: 8px">
                <input
                  type="text"
                  v-model="inputCupomTroca"
                  class="input"
                  style="text-transform: uppercase"
                  placeholder="Código da troca"
                  data-cy="input-cupom-troca"
                />
                <button
                  type="button"
                  class="btn btn--sm btn--secondary"
                  style="width: 100px"
                  @click="aplicarCupomTroca"
                  :disabled="isApplyingTroca || !inputCupomTroca"
                  data-cy="btn-adicionar-troca"
                >
                  {{ isApplyingTroca ? '...' : 'Adicionar' }}
                </button>
              </div>

              <div
                class="applied-exchange-list mt-3"
                v-if="resumoSessao.cuponsTrocaAplicados.length > 0"
              >
                <div
                  v-for="troca in resumoSessao.cuponsTrocaAplicados"
                  :key="troca.codigo"
                  class="applied-coupon-card mb-2"
                >
                  <span class="fw-medium size-14 success"
                    >Troca: {{ troca.codigo }} (-{{ formatarPreco(troca.valor) }})</span
                  >
                  <button
                    class="btn-text-action danger mt-1"
                    @click="removerCupomTroca(troca.codigo)"
                  >
                    Remover
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="card-selection mb-4" v-if="exigeCartao">
          <h3 class="fw-bold size-16 primary-100">3. Pagamento (Cartões)</h3>

          <div class="card-list" v-if="!isCardFormOpen">
            <p v-if="isLoadingCartoes" class="size-14 neutral-80 empty-msg">
              Carregando cartões...
            </p>
            <p v-else-if="cards.length === 0" class="size-14 neutral-80 empty-msg">
              Nenhum cartão adicionado.
            </p>

            <div v-for="card in cards" :key="card.id" class="card-item">
              <div style="display: flex; justify-content: space-between; align-items: flex-start">
                <label class="checkbox-label-wrapper">
                  <div class="checkbox-wrapper">
                    <label class="checkbox-container">
                      <input
                        type="checkbox"
                        :value="card.id"
                        v-model="cartoesSelecionadosIds"
                        @change="toggleCartao(card)"
                        class="checkbox-input"
                      />
                      <span class="checkmark"></span>
                    </label>
                  </div>
                  <div>
                    <span class="fw-bold size-14">
                      **** **** **** {{ (card.numeroCartao || card.numero || '').slice(-4) }}
                      <span v-if="card.preferencial" class="primary-100">(Preferencial)</span>
                    </span>
                    <p class="size-12 neutral-60 mt-1">
                      {{ card.nomeImpresso }} |
                      {{ getLabel(dominios.bandeirasCartao, card.bandeiraId || card.bandeira?.id) }}
                    </p>
                  </div>
                </label>

                <div class="address-item__actions" v-if="card.isTemporario">
                  <img
                    src="../../assets/icons/edit-secondary.svg"
                    @click.stop="editCard(card)"
                    alt="Editar"
                  />
                  <img
                    src="../../assets/icons/trash-danger.svg"
                    @click.stop="removeCard(card.id)"
                    alt="Excluir"
                  />
                </div>
              </div>

              <div v-if="isCartaoSelecionado(card.id)" class="card-value-input mt-3">
                <span class="fw-medium size-14 neutral-80">Valor a cobrar neste cartão</span>
                <div class="input-money-wrapper">
                  <span class="currency">R$</span>
                  <input
                    type="text"
                    v-model="getCartaoSelecionado(card.id).valorDefinido"
                    @input="aplicarMascaraMoeda($event, getCartaoSelecionado(card.id))"
                    class="input input-money"
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            v-if="!isCardFormOpen"
            type="button"
            @click="openCardForm"
            class="btn btn--sm btn--secondary btn--fit mt-3"
          >
            <img src="../../assets/icons/add-white.svg" alt="" v-if="false" />
            + Adicionar cartão
          </button>

          <div v-if="isCardFormOpen" class="card-form-container">
            <h3 class="fw-bold size-16 primary-100 mb-3">
              {{ editingCardId ? 'Editar Cartão' : 'Novo Cartão' }}
            </h3>

            <div class="register-form">
              <div class="field">
                <label class="field__label">Nome impresso no cartão</label>
                <input
                  type="text"
                  class="input"
                  v-model="cardForm.nomeImpresso"
                  style="text-transform: uppercase"
                />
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
                    maxlength="7"
                    v-model="cardForm.dataValidade"
                    @input="formatCardDate($event)"
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="field">
                  <label class="field__label">Código de segurança (CVV)</label>
                  <input
                    type="password"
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
                        <img src="../../assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
                      </div>
                    </div>
                    <div class="dropdown__list" v-show="dropdowns.bandeiraId">
                      <div
                        v-for="item in dominios.bandeirasCartao"
                        :key="item.id || item.value"
                        class="dropdown__option"
                        @click="
                          selectOption('bandeiraId', cardForm, 'bandeiraId', item.id || item.value)
                        "
                      >
                        {{ item.label || item.nome }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div
                class="checkbox-container"
                style="margin-top: 16px"
                @click="cardForm.salvarNaConta = !cardForm.salvarNaConta"
              >
                <input type="checkbox" :checked="cardForm.salvarNaConta" class="checkbox-input" />
                <span class="checkmark"></span>
                <span class="size-14 neutral-80"
                  >Salvar este cartão na minha conta (Não poderá ser editado depois)</span
                >
              </div>

              <div
                v-if="isFirstOrOnlyCard && cardForm.salvarNaConta"
                class="form-row"
                style="margin-top: 8px"
              >
                <span class="size-14 primary-100 fw-bold"
                  >★ Este será salvo como seu cartão preferencial</span
                >
              </div>
              <div
                v-else-if="cardForm.salvarNaConta"
                class="checkbox-container"
                style="margin-top: 8px"
                @click="cardForm.preferencial = !cardForm.preferencial"
              >
                <input type="checkbox" class="checkbox-input" :checked="cardForm.preferencial" />
                <span class="checkmark"></span>
                <span class="size-14 neutral-80">Definir como cartão preferencial</span>
              </div>

              <div class="form-row" style="gap: 12px; margin-top: 16px; justify-content: flex-end">
                <button
                  type="button"
                  @click="closeCardForm"
                  class="btn btn--sm btn--white-secondary"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  @click="saveCard"
                  class="btn btn--sm btn--primary"
                  :disabled="isSavingCard"
                >
                  {{ isSavingCard ? 'Salvando...' : 'Salvar' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <aside class="checkout-sidebar">
        <div class="summary-container">
          <h2 class="fw-semibold size-18 primary-100">Resumo do pedido</h2>

          <div class="summary-details">
            <div class="summary-item" v-for="item in itensCarrinho" :key="item.id">
              <span class="fw-regular size-14 neutral-80">
                {{ item.produtoNome }} <span class="fw-medium">x{{ item.quantidade }}</span>
              </span>
              <span class="fw-medium size-14 neutral-100">{{ formatarPreco(item.subtotal) }}</span>
            </div>
          </div>

          <div class="summary-details" style="margin-top: 8px">
            <div class="summary-item">
              <span class="fw-regular size-14 neutral-80">Subtotal Produtos</span>
              <span class="fw-medium size-14 neutral-100">{{ formatarPreco(subtotalItens) }}</span>
            </div>
            <div class="summary-item">
              <span class="fw-regular size-14 neutral-80">Frete</span>
              <span class="fw-medium size-14 neutral-100">{{
                formatarPreco(resumoSessao.frete)
              }}</span>
            </div>
          </div>

          <div
            class="summary-coupons"
            v-if="resumoSessao.cupomPromocional || resumoSessao.cuponsTrocaAplicados.length > 0"
          >
            <p class="fw-semibold size-14 neutral-100">Cupons Aplicados</p>
            <div class="summary-item coupon" v-if="resumoSessao.cupomPromocional">
              <span class="fw-regular size-14 neutral-80"
                >Promo ({{ resumoSessao.cupomPromocional.codigo }})</span
              >
              <span class="fw-medium size-14">-{{ formatarPreco(descontoPromocional) }}</span>
            </div>
            <div
              class="summary-item coupon"
              v-for="(cupom, index) in resumoSessao.cuponsTrocaAplicados"
              :key="index"
            >
              <span class="fw-regular size-14 neutral-80">Troca ({{ cupom.codigo }})</span>
              <span class="fw-medium size-14">-{{ formatarPreco(cupom.valor) }}</span>
            </div>
          </div>

          <hr class="hr-divider" />

          <div class="summary-total">
            <div class="summary-item">
              <span class="fw-semibold size-16 neutral-100">Total do Pedido</span>
              <span class="fw-bold size-16 neutral-100">{{ formatarPreco(totalGeral) }}</span>
            </div>

            <div class="summary-item" v-if="restanteAPagar > 0">
              <span class="fw-regular size-14 danger">Pendente nos Cartões</span>
              <span class="fw-bold size-16 danger">{{ formatarPreco(restanteAPagar) }}</span>
            </div>
            <div class="summary-item" v-else>
              <span class="fw-regular size-14 success">Restante a pagar</span>
              <span class="fw-bold size-16 success">R$ 0,00</span>
            </div>
          </div>

          <button
            type="button"
            @click="finalizarCompra"
            class="btn btn--lg btn--primary mt-4"
            data-cy="btn-finalizar-compra"
            :disabled="
              isProcessing ||
              isLoadingGlobal ||
              restanteAPagar > 0 ||
              !enderecoSelecionado ||
              isCalculatingFrete
            "
          >
            {{
              isProcessing
                ? 'Processando...'
                : isCalculatingFrete
                  ? 'Calculando Frete...'
                  : 'Finalizar compra'
            }}
          </button>
        </div>
      </aside>
    </div>
  </div>

  <div v-else style="display: flex; justify-content: center; padding: 60px">
    <p class="size-16 neutral-80">Preparando checkout...</p>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../../stores/cartStore.ts'
import { CarrinhoController } from '../../controllers/cliente/carrinho.controller.ts'
import { CheckoutClienteController } from '../../controllers/cliente/checkout.controller.ts'
import { EnderecoController } from '../../controllers/cliente/endereco.controller.ts'
import { CartaoController } from '../../controllers/cliente/cartao.controller.ts'
import { DominioController } from '../../controllers/shared/dominio.controller.ts'
import { FreteClienteController } from '../../controllers/cliente/frete.controller.ts'
import { CarteiraClienteController } from '../../controllers/cliente/carteira.controller.ts'
import { normalizeCEP, normalizeCardNumber, onlyNumbers } from '../../utils/masks.ts'

const router = useRouter()
const cartStore = useCartStore()

const isLoadingGlobal = ref(true)
const isProcessing = ref(false)
const isCalculatingFrete = ref(false)

const dominios = reactive({
  tiposResidencia: [],
  tiposEndereco: [],
  tiposLogradouro: [],
  bandeirasCartao: [],
  estados: [],
  paises: [],
})

const dropdowns = reactive({
  tipoResidencia: false,
  tipoEndereco: false,
  tipoLogradouro: false,
  bandeiraId: false,
  nomeEstado: false,
  nomePais: false,
})

const getLabel = (array, valueOrId) => {
  if (!array || array.length === 0 || !valueOrId) return ''
  const item = array.find((i) => i.value === valueOrId || i.id === valueOrId)
  return item ? item.label || item.nome : valueOrId
}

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

const addresses = ref([])
const isAddressFormOpen = ref(false)
let editingAddressId = null
const enderecoSelecionado = ref(null)
const isLoadingEnderecos = ref(false)
const isSavingAddress = ref(false)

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
  salvarNaConta: true,
})

const resetAddressForm = () => {
  Object.keys(addressForm).forEach((k) => (addressForm[k] = ''))
  addressForm.salvarNaConta = true
  editingAddressId = null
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
  if (!addressForm.nomeIdentificacao || !addressForm.logradouro)
    return alert('Preencha os dados obrigatórios do endereço!')

  if (addressForm.salvarNaConta) {
    isSavingAddress.value = true

    const response = await EnderecoController.create(addressForm)

    if (response.success) {
      await carregarEnderecos()
      enderecoSelecionado.value = response.data.id
      closeAddressForm()
    } else {
      alert(response.message || 'Erro ao salvar endereço no banco.')
    }
    isSavingAddress.value = false
  } else {
    if (editingAddressId) {
      const index = addresses.value.findIndex((a) => a.id === editingAddressId)
      if (index !== -1)
        addresses.value[index] = { ...addressForm, id: editingAddressId, isTemporario: true }
    } else {
      const novoId = 'temp-' + Date.now()
      addresses.value.push({ ...addressForm, id: novoId, isTemporario: true })
      enderecoSelecionado.value = novoId
    }
    closeAddressForm()
  }
}
const editAddress = (addr) => {
  if (!addr.isTemporario)
    return alert('Este endereço já está salvo na conta e não pode ser editado aqui.')
  editingAddressId = addr.id
  Object.assign(addressForm, addr)
  addressForm.salvarNaConta = false
  isAddressFormOpen.value = true
}

const removeAddress = (id) => {
  addresses.value = addresses.value.filter((a) => a.id !== id)
  if (enderecoSelecionado.value === id) enderecoSelecionado.value = null
}

const parseMoeda = (str) => {
  if (!str) return 0
  if (typeof str === 'number') return str
  return Number(String(str).replace(/\./g, '').replace(',', '.'))
}

const cards = ref([])
const isCardFormOpen = ref(false)
let editingCardId = null
const cartoesSelecionadosIds = ref([])
const cartoesParaPagar = ref([])
const isLoadingCartoes = ref(false)
const isSavingCard = ref(false)

const cardForm = reactive({
  numeroCartao: '',
  nomeImpresso: '',
  codigoSeguranca: '',
  dataValidade: '',
  bandeiraId: '',
  preferencial: false,
  salvarNaConta: true,
})

const formatCardDate = (event) => {
  let v = event.target.value.replace(/\D/g, '')
  if (v.length > 6) v = v.slice(0, 6)
  if (v.length > 2) v = v.replace(/^(\d{2})(\d{1,4})/, '$1/$2')
  cardForm.dataValidade = v
}

const isFirstOrOnlyCard = computed(() => {
  return (
    cards.value.length === 0 || (cards.value.length === 1 && editingCardId === cards.value[0].id)
  )
})

const resetCardForm = () => {
  Object.keys(cardForm).forEach((k) => (cardForm[k] = ''))
  cardForm.preferencial = false
  cardForm.salvarNaConta = true
  editingCardId = null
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
  if (!cardForm.numeroCartao || !cardForm.bandeiraId)
    return alert('Preencha os dados obrigatórios do cartão!')

  const regexValidade = /^(0[1-9]|1[0-2])\/\d{4}$/
  if (!regexValidade.test(cardForm.dataValidade)) {
    return alert('A data de validade deve estar no formato completo MM/AAAA. Ex: 12/2030')
  }

  if (cardForm.salvarNaConta) {
    isSavingCard.value = true
    if (isFirstOrOnlyCard.value) cardForm.preferencial = true

    const response = await CartaoController.create(cardForm)

    if (response.success) {
      await carregarCartoes()
      if (!cartoesSelecionadosIds.value.includes(response.data.id)) {
        cartoesSelecionadosIds.value.push(response.data.id)
        toggleCartao(response.data)
      }
      closeCardForm()
    } else {
      alert(response.message || 'Erro ao salvar cartão no banco.')
    }
    isSavingCard.value = false
  } else {
    if (isFirstOrOnlyCard.value) cardForm.preferencial = true

    if (editingCardId) {
      const index = cards.value.findIndex((c) => c.id === editingCardId)
      if (index !== -1) cards.value[index] = { ...cardForm, id: editingCardId, isTemporario: true }
    } else {
      const novoId = 'temp-' + Date.now()
      const novoCartao = { ...cardForm, id: novoId, isTemporario: true }
      cards.value.push(novoCartao)
      cartoesSelecionadosIds.value.push(novoId)
      toggleCartao(novoCartao)
    }
    closeCardForm()
  }
}
const editCard = (card) => {
  if (!card.isTemporario)
    return alert('Este cartão já está salvo na conta e não pode ser editado aqui.')
  editingCardId = card.id
  Object.assign(cardForm, card)
  cardForm.salvarNaConta = false
  isCardFormOpen.value = true
}

const removeCard = (id) => {
  cards.value = cards.value.filter((c) => c.id !== id)
  cartoesSelecionadosIds.value = cartoesSelecionadosIds.value.filter((cId) => cId !== id)
  cartoesParaPagar.value = cartoesParaPagar.value.filter((c) => c.cartaoId !== id)
}

const inputCupomPromocional = ref('')
const inputCupomTroca = ref('')
const isApplyingCupom = ref(false)
const isApplyingTroca = ref(false)
const itensCarrinho = ref([])
const resumoSessao = ref({ frete: 0, cupomPromocional: null, cuponsTrocaAplicados: [] })

const round2 = (num) => Math.round(num * 100) / 100

const subtotalItens = computed(() =>
  round2(itensCarrinho.value.reduce((acc, item) => acc + item.subtotal, 0)),
)
const subtotalPedido = computed(() =>
  round2(subtotalItens.value + Number(resumoSessao.value.frete || 0)),
)

const descontoPromocional = computed(() => {
  const cupom = resumoSessao.value.cupomPromocional
  if (!cupom) return 0
  let descontado =
    cupom.tipoDesconto === 'PERCENTUAL'
      ? (subtotalPedido.value * Number(cupom.valor)) / 100
      : Number(cupom.valor)
  return round2(Math.min(descontado, subtotalPedido.value))
})

const descontoTroca = computed(() => {
  const totalTroca = resumoSessao.value.cuponsTrocaAplicados.reduce(
    (acc, c) => acc + Number(c.valor),
    0,
  )
  return round2(Math.min(totalTroca, subtotalPedido.value - descontoPromocional.value))
})

const totalGeral = computed(() =>
  round2(Math.max(subtotalPedido.value - descontoPromocional.value - descontoTroca.value, 0)),
)
const exigeCartao = computed(() => totalGeral.value > 0)

const restanteAPagar = computed(() => {
  const totalPagoNosCartoes = cartoesParaPagar.value.reduce(
    (acc, c) => acc + parseMoeda(c.valorDefinido),
    0,
  )
  return round2(Math.max(totalGeral.value - totalPagoNosCartoes, 0))
})

const aplicarMascaraMoeda = (event, cartaoPagar) => {
  let value = String(event.target.value).replace(/\D/g, '')
  if (!value) value = '0'
  const numberValue = Number(value) / 100
  cartaoPagar.valorDefinido = numberValue.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  validarValorCartao(cartaoPagar)
}

const toggleCartao = (cartao) => {
  const isChecked = cartoesSelecionadosIds.value.includes(cartao.id)
  if (isChecked) {
    if (!cartoesParaPagar.value.find((c) => c.cartaoId === cartao.id)) {
      cartoesParaPagar.value.push({
        cartaoId: cartao.id,
        valorDefinido:
          restanteAPagar.value > 0
            ? restanteAPagar.value.toLocaleString('pt-BR', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })
            : '0,00',
      })
    }
  } else {
    cartoesParaPagar.value = cartoesParaPagar.value.filter((c) => c.cartaoId !== cartao.id)
  }
}

const validarValorCartao = (cartaoPagar) => {
  if (!cartaoPagar) return
  const somaOutros = cartoesParaPagar.value
    .filter((c) => c.cartaoId !== cartaoPagar.cartaoId)
    .reduce((acc, c) => acc + parseMoeda(c.valorDefinido), 0)
  const maxPermitido = round2(Math.max(totalGeral.value - somaOutros, 0))
  const valorDigitado = parseMoeda(cartaoPagar.valorDefinido)

  if (valorDigitado > maxPermitido) {
    cartaoPagar.valorDefinido = maxPermitido.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  }
  cartoesParaPagar.value = [...cartoesParaPagar.value]
}

const isCartaoSelecionado = (id) => cartoesSelecionadosIds.value.includes(id)
const getCartaoSelecionado = (id) => cartoesParaPagar.value.find((c) => c.cartaoId === id) || {}

const aplicarCupomPromocional = async () => {
  const codigo = inputCupomPromocional.value.trim()
  if (!codigo) return
  isApplyingCupom.value = true

  const response = await CarteiraClienteController.validarCupom(codigo)

  if (response.success && response.data) {
    if (resumoSessao.value.cupomPromocional) {
      alert('Você já possui um cupom promocional aplicado. Remova-o antes de adicionar outro.')
    } else {
      resumoSessao.value.cupomPromocional = response.data
      inputCupomPromocional.value = ''
    }
  } else {
    alert(response.message || 'Cupom inválido ou expirado.')
  }
  isApplyingCupom.value = false
}

const removerCupomPromocional = () => {
  resumoSessao.value.cupomPromocional = null
}

const aplicarCupomTroca = async () => {
  const codigo = inputCupomTroca.value.trim()
  if (!codigo) return

  if (resumoSessao.value.cuponsTrocaAplicados.find((c) => c.codigo === codigo)) {
    return alert('Este cupom de troca já foi adicionado.')
  }

  isApplyingTroca.value = true

  const response = await CarteiraClienteController.validarCupom(codigo)

  if (response.success && response.data) {
    response.data.isTroca = true
    resumoSessao.value.cuponsTrocaAplicados.push(response.data)
    inputCupomTroca.value = ''
  } else {
    alert(response.message || 'Cupom de troca inválido ou sem saldo.')
  }
  isApplyingTroca.value = false
}

const removerCupomTroca = (codigo) => {
  resumoSessao.value.cuponsTrocaAplicados = resumoSessao.value.cuponsTrocaAplicados.filter(
    (c) => c.codigo !== codigo,
  )
}

const finalizarCompra = async () => {
  isProcessing.value = true

  const enderecoSel = addresses.value.find((a) => a.id === enderecoSelecionado.value)
  const isEndTemporario = enderecoSel?.isTemporario

  const cartoesFormatados = cartoesParaPagar.value.map((c) => {
    const cardObj = cards.value.find((card) => card.id === c.cartaoId)
    return {
      cartaoCreditoId: cardObj.isTemporario ? undefined : c.cartaoId,
      cartaoNovo: cardObj.isTemporario ? cardObj : undefined, 
      valor: round2(parseMoeda(c.valorDefinido)),
    }
  })

  const payload = {
    enderecoEntregaId: isEndTemporario ? undefined : enderecoSelecionado.value,
    enderecoEntregaNovo: isEndTemporario ? enderecoSel : undefined, 
    enderecoCobrancaId: isEndTemporario ? undefined : enderecoSelecionado.value,
    enderecoCobrancaNovo: isEndTemporario ? enderecoSel : undefined, 
    cupomPromocional: resumoSessao.value.cupomPromocional?.codigo || undefined,
    cuponsTroca: resumoSessao.value.cuponsTrocaAplicados.map((c) => c.codigo) || [],
    cartoes: cartoesFormatados,
  }

  const response = await CheckoutClienteController.processar(payload)
  if (response.success) {
    sessionStorage.removeItem('checkout_resumo')
    cartStore.setTotalItens(0)
    router.push('/cliente/sucesso')
  } else {
    alert(response.message || 'Erro ao processar compra.')
  }
  isProcessing.value = false
}
const voltarParaCarrinho = () => router.push('/cliente/carrinho')
const formatarPreco = (v) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0)

watch(enderecoSelecionado, async (novoId) => {
  if (!novoId) return
  const endereco = addresses.value.find((e) => e.id === novoId)
  if (endereco && endereco.cep) {
    isCalculatingFrete.value = true
    try {
      const cepLimpo = endereco.cep.replace(/\D/g, '')
      const response = await FreteClienteController.calcular(cepLimpo)
      if (response.success && response.data)
        resumoSessao.value.frete = Number(response.data.valor || 0)
    } catch (error) {
      console.error('Erro ao recalcular frete:', error)
    } finally {
      isCalculatingFrete.value = false
    }
  }
})

watch(totalGeral, (novoTotal) => {
  if (cartoesParaPagar.value.length === 1) {
    cartoesParaPagar.value[0].valorDefinido = novoTotal.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  } else if (cartoesParaPagar.value.length > 1) {
    cartoesParaPagar.value.forEach((c) => validarValorCartao(c))
  }
})

onMounted(async () => {
  const resumoString = sessionStorage.getItem('checkout_resumo')
  if (resumoString) resumoSessao.value = JSON.parse(resumoString)
  else return router.push('/cliente/carrinho')

  await Promise.all([
    carregarDominiosGlobais(),
    carregarItensDoCarrinho(),
    carregarEnderecos(),
    carregarCartoes(),
  ])

  if (addresses.value.length === 0) openAddressForm()
  isLoadingGlobal.value = false
})

const carregarDominiosGlobais = async () => {
  const result = await DominioController.getAll()
  if (result.success && result.data) {
    if (result.data.tiposResidencia) dominios.tiposResidencia = result.data.tiposResidencia
    if (result.data.tiposEndereco) dominios.tiposEndereco = result.data.tiposEndereco
    if (result.data.tiposLogradouro) dominios.tiposLogradouro = result.data.tiposLogradouro
    if (result.data.bandeirasCartao) dominios.bandeirasCartao = result.data.bandeirasCartao
    if (result.data.estados) dominios.estados = result.data.estados
    if (result.data.paises) dominios.paises = result.data.paises
  }
}

const carregarItensDoCarrinho = async () => {
  const response = await CarrinhoController.get()
  if (response.success) itensCarrinho.value = response.data.itens || []
}

const carregarEnderecos = async () => {
  isLoadingEnderecos.value = true
  const response = await EnderecoController.list()
  if (response.success) {
    const temporarios = addresses.value.filter((a) => a.isTemporario)
    addresses.value = [...response.data, ...temporarios]
    if (addresses.value.length > 0 && !enderecoSelecionado.value) {
      enderecoSelecionado.value = addresses.value[0].id
    }
  }
  isLoadingEnderecos.value = false
}

const carregarCartoes = async () => {
  isLoadingCartoes.value = true
  const response = await CartaoController.list()
  if (response.success) {
    const temporarios = cards.value.filter((c) => c.isTemporario)
    cards.value = [...response.data, ...temporarios]
  }
  isLoadingCartoes.value = false
}
</script>

<style scoped>
/* ==========================================
   LAYOUT BASE E CABEÇALHO (CHECKOUT)
========================================== */
.checkout-page {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 40px 60px;
  gap: 40px;
  background-color: var(--white);
}

.back-container {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: opacity 0.2s;
}
.back-container:hover {
  opacity: 0.7;
}

.checkout-content {
  display: flex;
  flex-direction: row;
  gap: 40px;
  align-items: flex-start;
}

.checkout-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* ==========================================
   ESTRUTURA COPIADA DO CADASTRO (CARDS E LISTAS)
========================================== */
.card-selection {
  border: 1px solid var(--primary-20);
  border-radius: 8px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background-color: var(--white);
}

.address-list,
.card-list {
  display: flex;
  flex-direction: column;
}

.address-item,
.card-item {
  padding: 12px 0;
  border-bottom: 1px solid var(--neutral-20);
  border-radius: 0;
  background-color: transparent;
}
.address-item:last-child,
.card-item:last-child {
  border-bottom: none;
}

.address-item__actions {
  display: flex;
  gap: 8px;
}
.address-item__actions img {
  width: 18px;
  cursor: pointer;
}

.empty-msg {
  padding: 12px 0;
}

.radio-label-wrapper,
.checkbox-label-wrapper {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  cursor: pointer;
  width: 100%;
}

.address-form-container,
.card-form-container {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px dashed var(--primary-20);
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
.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  position: relative;
}
.input {
  width: 100%;
  border: 1px solid var(--neutral-40);
  border-radius: 6px;
  padding: 10px 12px;
}

.field--textarea {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.input-container--scroll {
  border: 1px solid var(--neutral-40);
  border-radius: 6px;
  padding: 10px 12px;
}
.input--textarea {
  width: 100%;
  border: none;
  resize: none;
  outline: none;
  min-height: 80px;
}

/* Checkboxes */
.checkbox-container {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

/* Dropdowns */
.dropdown {
  position: relative;
  width: 100%;
}
.dropdown__header {
  height: 42px;
  padding: 0 12px;
  border: 1px solid var(--neutral-40);
  border-radius: 6px;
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
  border-radius: 6px;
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

.btn--fit {
  width: fit-content;
  padding: 0 24px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

/* ==========================================
   INPUTS DE PAGAMENTO E CUPONS
========================================== */
.card-value-input {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  background-color: var(--white);
  padding: 12px 16px;
  border-radius: 8px;
  border: 1px dashed var(--neutral-40);
  width: 100%;
}
.input-money-wrapper {
  display: flex;
  align-items: center;
  background: var(--white);
  border: 1px solid var(--neutral-40);
  border-radius: 6px;
  overflow: hidden;
  width: 140px;
  height: 40px;
  transition: border-color 0.2s;
}
.input-money-wrapper:focus-within {
  border-color: var(--primary-100);
}
.input-money-wrapper .currency {
  padding: 0 12px;
  color: var(--neutral-80);
  font-weight: 500;
  background-color: var(--neutral-20);
  border-right: 1px solid var(--neutral-40);
  height: 100%;
  display: flex;
  align-items: center;
}
.input-money {
  border: none;
  outline: none;
  padding: 0 12px;
  width: 100%;
  font-weight: 600;
  font-size: 16px;
  color: var(--neutral-100);
}

.applied-coupon-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 12px 16px;
  background-color: var(--success-soft);
  border: 1px dashed var(--success);
  border-radius: 8px;
}
.btn-text-action {
  background: transparent;
  border: none;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  text-decoration: underline;
}

/* ==========================================
   SIDEBAR (RESUMO)
========================================== */
.checkout-sidebar {
  width: 400px;
  position: sticky;
  top: 100px;
}
.summary-container {
  background-color: #f0f4f8;
  padding: 32px;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.summary-details,
.summary-coupons,
.summary-total {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.summary-item.coupon span {
  color: var(--danger);
}
.hr-divider {
  border-top: 1px solid var(--neutral-40);
}
.mb-2 {
  margin-bottom: 8px;
}
.mb-3 {
  margin-bottom: 16px;
}
.mt-3 {
  margin-top: 16px;
}
.mt-1 {
  margin-top: 4px;
}
.d-flex {
  display: flex;
}
.align-items-center {
  align-items: center;
}
.gap-2 {
  gap: 8px;
}
</style>
