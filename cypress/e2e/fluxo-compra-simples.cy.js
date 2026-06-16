describe('Fluxo de Compra de Ponta a Ponta', () => {
  const user = { email: 'cypress@cypress.com', password: 'Cypress@123' }

  const address = {
    apelido: 'Minha Casa',
    tipoResidencia: 'Casa',
    tipoEndereco: 'Ambos',
    tipoLogradouro: 'Rua',
    logradouro: 'Rua Exemplo',
    numero: '123',
    bairro: 'Centro',
    cidade: 'Suzano',
    estado: 'São paulo',
    pais: 'Brasil',
    cep: '12345678',
  }

  const card = {
    nome: 'CYPRESS TESTE',
    numero: '1234567812345678',
    validade: '062030',
    codigoSeguranca: '123',
    bandeira: 'Elo',
  }

  const termoBusca = 'Ração'

  beforeEach(() => {
    cy.visit('http://localhost:5173/')
  })

  const preencherCampo = (label, valor) => {
    cy.contains('.field__label', new RegExp(`^\\s*${label}`, 'i'))
      .closest('.field')
      .within(() => {
        cy.get('input').should('be.visible').clear().type(valor, { delay: 200 })
      })
  }

  const selecionarDropdown = (label, opcao) => {
    cy.contains('.field__label', new RegExp(`^\\s*${label}`, 'i'))
      .closest('.field')
      .within(() => {
        cy.get('.dropdown__header').should('be.visible').click()
        cy.wait(1000)
        cy.contains('.dropdown__option', opcao).scrollIntoView().should('be.visible').click()
      })
  }

  it('deve realizar o fluxo completo de compra com sucesso', () => {
    cy.get('#emailInput').type(user.email, { delay: 200 })
    cy.get('#passwordInput').type(user.password, { delay: 200 })

    cy.wait(1000)
    cy.get('button[type="submit"]').click()
    cy.url().should('include', '/cliente/loja')

    cy.wait(1000)

    cy.get('.input--search').type(`${termoBusca}{enter}`, { delay: 200 })
    cy.wait(1000)
    cy.get('.product-item', { timeout: 10000 }).first().find('.btn--lg.btn--primary').click()

    cy.wait(1000)
    cy.contains('button', /adicionar/i).click()

    cy.get('body').then(($body) => {
      if ($body.find('.modal-box').length > 0) {
        cy.wait(1000)
        cy.contains('button', 'Entendido').click()
      }
    })

    cy.url().should('include', '/cliente/carrinho')
    cy.wait(1000)
    cy.contains('button', 'Ir para pagamento').click()

    cy.wait(1000)
    cy.contains('button', '+ Adicionar endereço').should('be.visible').click()

    preencherCampo('Apelido', address.apelido)
    selecionarDropdown('Tipo de residência', address.tipoResidencia)
    selecionarDropdown('Tipo de endereço', address.tipoEndereco)
    selecionarDropdown('Tipo de logradouro', address.tipoLogradouro)
    preencherCampo('Logradouro', address.logradouro)
    preencherCampo('Número', address.numero)
    preencherCampo('Bairro', address.bairro)
    preencherCampo('Cidade', address.cidade)
    selecionarDropdown('Estado', address.estado)
    selecionarDropdown('País', address.pais)
    preencherCampo('CEP', address.cep)

    cy.contains('span', 'Salvar este endereço na minha conta')
      .scrollIntoView()
      .should('be.visible')
      .click()

    cy.wait(1000)
    cy.contains('button', 'Salvar').should('not.be.disabled').click()
    cy.contains('h3', 'Novo Endereço').should('not.exist')

    cy.contains('button', '+ Adicionar cartão').should('be.visible').click()

    preencherCampo('Nome impresso', card.nome)
    preencherCampo('Número', card.numero)
    preencherCampo('Validade', card.validade)
    preencherCampo('Código de segurança', card.codigoSeguranca)
    selecionarDropdown('Bandeira', card.bandeira)

    cy.contains('span', 'Salvar este cartão na minha conta')
      .scrollIntoView()
      .should('be.visible')
      .click()

    cy.wait(1000)
    cy.contains('button', 'Salvar').should('not.be.disabled').click()
    cy.contains('h3', 'Novo Cartão').should('not.exist')

    cy.wait(1500)
    cy.contains('button', 'Finalizar compra').should('be.visible').should('not.be.disabled').click()
    cy.url().should('include', '/cliente/sucesso', { timeout: 10000 })
    cy.wait(1500)
  })
})
