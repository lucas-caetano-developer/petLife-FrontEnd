describe('Fluxo Completo: Solicitação de Devolução Total e Recusa pelo Admin', () => {
  const cliente = { email: 'cypress@cypress.com', password: 'Cypress@123' }
  const admin = { email: 'admin@lifepet.com', password: 'Admin@123' }

  const pedidoIdOriginal = '249'

  beforeEach(() => {
    cy.visit('http://localhost:5173/')
  })

  it('deve solicitar devolução total (cliente), rejeitar (admin) e validar status (cliente)', () => {
    cy.get('#emailInput').type(cliente.email, { delay: 200 })
    cy.get('#passwordInput').type(cliente.password, { delay: 200 })
    cy.wait(1000)
    cy.get('button[type="submit"]').click()
    cy.url().should('include', '/cliente/loja')
    cy.wait(1000)

    cy.contains('.nav-link', 'Meus pedidos').click()
    cy.wait(1000)

    cy.contains('.tab-btn', 'Finalizado').click()
    cy.wait(1500)

    cy.contains('.info-header span', new RegExp(`^ID:\\s*${pedidoIdOriginal}$`))
      .parents('.order-card')
      .contains('button', 'Detalhes do pedido')
      .click()
    cy.wait(1500)

    cy.contains('button', 'Solicitar Troca').should('be.visible').click()
    cy.wait(1500)

    cy.contains('button', 'Devolver Pedido Completo').should('be.visible').click()
    cy.wait(500)

    cy.get('textarea')
      .first()
      .clear()
      .type('Me arrependi da compra, gostaria de devolver tudo conforme o prazo legal.', {
        delay: 50,
      })
    cy.wait(1000)

    cy.contains('button', 'Enviar Solicitação').should('not.be.disabled').click()

    cy.contains('Solicitação Enviada!', { timeout: 10000 }).should('be.visible')
    cy.wait(1000)

    cy.contains('button', 'Entendi').click()
    cy.wait(1000)

    cy.get('a[title="Meu Perfil"]').click({ force: true })
    cy.wait(1500)

    cy.contains('.form-actions button', 'Sair da conta').click()
    cy.wait(1000)

    cy.contains('h2', 'Sair da conta?').should('be.visible')
    cy.get('.modal-box').contains('button', 'Sair da conta').click()
    cy.wait(1500)

    cy.get('#emailInput').type(admin.email, { delay: 200 })
    cy.get('#passwordInput').type(admin.password, { delay: 200 })
    cy.wait(1000)
    cy.get('button[type="submit"]').click()
    cy.url().should('include', '/admin/dashboard')
    cy.wait(1000)

    cy.contains('.admin-sidebar__text', 'Pedidos').click()
    cy.wait(1500)

    cy.contains('button', 'Filtro').click()

    cy.contains('.modal-box h3', 'Filtro').should('be.visible')
    cy.wait(500)

    cy.get('.modal-box').find('input').first().clear().type(pedidoIdOriginal, { delay: 200 })

    cy.get('.modal-box').contains('button', 'Filtrar').click()
    cy.wait(1500)

    cy.get('button.action-view').first().click()
    cy.url().should('include', '/admin/pedidos/detalhes')
    cy.wait(4000)

    cy.contains('button', 'Rejeitar troca').should('be.visible').click()
    cy.wait(1000)

    cy.contains('.modal-box h2', 'Rejeitar Troca').should('be.visible')

    cy.get('.modal-box textarea[placeholder="Motivo da recusa..."]').type(
      'Solicitação recusada. O prazo de arrependimento (7 dias) já expirou.',
      { delay: 50 },
    )
    cy.wait(1000)

    cy.get('.modal-box').contains('button', 'Rejeitar').click()
    cy.wait(1500)

    cy.contains('h2', 'Ação realizada!').should('be.visible')
    cy.get('.modal-box').contains('button', 'OK').click()
    cy.wait(1500)

    cy.contains('button', 'Histórico de Movimentações').click()
    cy.wait(3000)

    cy.contains('.admin-sidebar__text', 'Sair da conta').click({ force: true })
    cy.wait(1500)

    cy.get('#emailInput').type(cliente.email, { delay: 200 })
    cy.get('#passwordInput').type(cliente.password, { delay: 200 })
    cy.wait(1000)
    cy.get('button[type="submit"]').click()
    cy.wait(1000)

    cy.contains('.nav-link', 'Meus pedidos').click()
    cy.wait(1500)

    cy.contains('.tab-btn', 'Trocas').click()
    cy.wait(1500)

    cy.contains('.info-header span', new RegExp(`^ID:\\s*${pedidoIdOriginal}$`))
      .parents('.order-card')
      .contains('button', 'Detalhes do pedido')
      .click()

    cy.wait(4000)
  })
})
