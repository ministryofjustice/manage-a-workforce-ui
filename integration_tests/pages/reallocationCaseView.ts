import Page, { PageElement } from './page'

export default class ReallocationCaseViewPage extends Page {
  constructor() {
    super('Summary')
  }

  popHeader = (): PageElement => cy.get('#pop-header')

  appSummaryCard = (): PageElement => cy.get('.app-summary-card')

  licenceConditionsTitle = (): PageElement =>
    cy.get('#licence-conditions > .govuk-summary-list > .govuk-summary-list__row > .govuk-summary-list__key')
}
