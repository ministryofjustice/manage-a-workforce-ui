import Page from '../pages/page'
import ReallocationCaseViewPage from '../pages/reallocationCaseView'

context('Reallocation summary', () => {
  beforeEach(() => {
    cy.task('stubSetup')
    cy.task('stubForLaoStatus', { crn: 'J678910', response: false })
    cy.task('stubForPduAllowedForUser', { userId: 'USER1', pdu: 'PDU1', errorCode: 200 })
    cy.task('stubForRegionAllowedForUser', { userId: 'USER1', region: 'RG1', errorCode: 200 })
    cy.task('stubGetAllocatedCase')
    cy.task('stubGetAssessmentDate')
    cy.task('stubGetAllocatedRiskV1')
    cy.task('stubGetCrnAccess', {
      crn: 'J678910',
      userId: 'USER1',
      allowed: true,
    })

    cy.signIn()

    cy.visit('/pdu/PDU1/J678910/reallocation-case-view')
  })

  it('should display orange tag for provisional tier', () => {
    cy.task('stubGetAllocatedCase', { provisionalTier: true })
    cy.reload()

    const reallocationCaseViewPage = Page.verifyOnPage(ReallocationCaseViewPage)
    reallocationCaseViewPage.popHeader().should('be.visible')
    reallocationCaseViewPage
      .popHeader()
      .within(() => cy.get('.govuk-body.govuk-tag--orange').should('be.visible').and('contain.text', 'Provisional'))

    reallocationCaseViewPage.appSummaryCard().should('be.visible')
    reallocationCaseViewPage
      .appSummaryCard()
      .eq(0)
      .get('.govuk-summary-list__row')
      .eq(0)
      .within(() => cy.get('.govuk-body.govuk-tag--orange').should('be.visible').and('contain.text', 'Provisional'))
  })

  it('should display red tag for missing tier', () => {
    cy.task('stubGetAllocatedCase', { tier: 'MISSING' })
    cy.reload()

    const reallocationCaseViewPage = Page.verifyOnPage(ReallocationCaseViewPage)
    reallocationCaseViewPage.popHeader().should('be.visible')
    reallocationCaseViewPage
      .popHeader()
      .within(() => cy.get('.govuk-body.govuk-tag--red').should('be.visible').and('contain.text', 'Missing'))

    reallocationCaseViewPage.appSummaryCard().should('be.visible')
    reallocationCaseViewPage
      .appSummaryCard()
      .eq(0)
      .get('.govuk-summary-list__row')
      .eq(0)
      .within(() => cy.get('.govuk-body.govuk-tag--red').should('be.visible').and('contain.text', 'Missing'))
  })

  it('Community case should not have licence conditions card', () => {
    cy.task('stubGetAllocatedCase', { type: 'COMMUNITY' })
    cy.reload()
    cy.visit('/pdu/PDU1/J678910/reallocation-case-view')
    cy.reload()
    const reallocationCaseViewPage = Page.verifyOnPage(ReallocationCaseViewPage)
    reallocationCaseViewPage.licenceConditionsTitle().should('not.exist')
  })

  it('License case without licence conditions visible on page', () => {
    cy.visit('/pdu/PDU1/J678910/reallocation-case-view')
    cy.reload()
    const reallocationCaseViewPage = Page.verifyOnPage(ReallocationCaseViewPage)
    reallocationCaseViewPage.licenceConditionsTitle().should('have.text', 'Licence conditions')
    cy.get('#licence-conditions-standard').should(
      'have.text',
      'Standard licence conditions apply. View the Licence conditions policy framework (opens in a new tab)',
    )
    cy.get('#no-additional-licence-conditions').should(
      'contain.text',
      'There are no additional licence conditions to display',
    )
  })

  it('License case with licence conditions visible on page', () => {
    cy.task('stubGetAllocatedCaseWithLicenceConditions')
    cy.visit('/pdu/PDU1/J678910/reallocation-case-view')
    cy.reload()
    const reallocationCaseViewPage = Page.verifyOnPage(ReallocationCaseViewPage)
    reallocationCaseViewPage.licenceConditionsTitle().should('have.text', 'Licence conditions')
    cy.get('#licence-conditions-standard').should(
      'have.text',
      'Standard licence conditions apply. View the Licence conditions policy framework (opens in a new tab)',
    )
    cy.get('.govuk-details #additional-licence-conditions').eq(0).should('contain.text', 'Curfew Arrangement')
    cy.get('.govuk-details #additional-licence-conditions').eq(1).should('contain.text', 'Drug Testing Condition')
  })
})
