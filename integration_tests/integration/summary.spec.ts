import SummaryRestrictedPage from '../pages/summaryRestricted'
import Page from '../pages/page'
import SummaryPage from '../pages/summary'
import outOfAreasBannerBlurb from '../constants'

context('Summary', () => {
  beforeEach(() => {
    cy.task('stubSetup')
    cy.task('stubForLaoStatus', { crn: 'J678910', response: false })
    cy.task('stubForCrnAllowedUserRegion', { userId: 'USER1', crn: 'J678910', convictionNumber: '1', errorCode: 200 })
    cy.task('stubForPduAllowedForUser', { userId: 'USER1', pdu: 'PDU1', errorCode: 200 })
    cy.task('stubForRegionAllowedForUser', { userId: 'USER1', region: 'RG1', errorCode: 200 })
    cy.task('stubGetUnallocatedCase')
    cy.signIn()
  })

  it('Caption text visible on page', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.captionText().should('contain', 'CRN: J678910').and('contain', 'Tier:').and('contain', 'C')
  })

  it('Missing tier in header should display red tag', () => {
    cy.task('stubGetRiskV1')
    cy.task('stubGetUnallocatedCase', {
      tier: 'MISSING',
    })
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.captionText().should('contain', 'CRN: J678910').and('contain', 'Tier:')
    summaryPage.redMissingTag().should('contain', 'Missing')
    summaryPage.tagCaption().should('contain', 'Tier cannot be calculated as key assessment data missing')
  })

  it('Provisional tier in header should display orange tag', () => {
    cy.task('stubGetRiskV1')
    cy.task('stubGetUnallocatedCase', {
      provisionalTier: true,
    })
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.captionText().should('contain', 'CRN: J678910').and('contain', 'Tier:').and('contain', 'C')
    summaryPage.orangeProvisionalTag().should('contain', 'Provisional')
    summaryPage.tagCaption().should('contain', 'Tier is provisional until dynamic CSRP completed and ROSH confirmed')
  })

  it('Summary header visible on page and out of area transfer banner is not visible on page', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.summaryHeading().should('contain', 'Summary')
    cy.contains(outOfAreasBannerBlurb).should('not.exist')
  })

  it('Out of area transfer banner is visible on page and continue button is disabled when case is out of area transfer case', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    cy.task('stubGetUnallocatedCaseWhereIsOutOfAreaTransfer')
    cy.reload()
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.summaryHeading().should('contain', 'Summary')
    summaryPage.outOfAreaBanner().should('contain', outOfAreasBannerBlurb)
    summaryPage.button().should('contain', 'Continue')
    summaryPage.button().should('be.disabled')
  })

  it('Sub nav visible on page', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage
      .subNav()
      .should('contain', 'Summary')
      .and('contain', 'Probation record')
      .and('contain', 'Risk')
      .and('contain', 'Documents')
  })

  it('Summary tab is highlighted', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.highlightedTab().should('contain.text', 'Summary')
  })

  it('Continue button enabled and visible on page', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.button().should('contain', 'Continue')
    summaryPage.button().should('not.be.disabled')
  })

  it('Personal details visible on page', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.personalDetailsTitle().should('have.text', 'Personal details')
    cy.get('#personal-details .govuk-summary-list').getSummaryList().should('deep.equal', {
      Name: 'Dylan Adam Armstrong',
      Gender: 'Male',
      'Date of birth': '27 September 1984 (37 years old)',
      PNC: 'D/9874483AB',
      'Main address':
        '5A The Building The StreetReadingBerkshireRG22 3EFType of address: Rental accommodation (verified)Start date: 25 August 2022',
    })
  })

  it('Personal details no fixed abode address visible on page', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    cy.task('stubGetUnallocatedCaseMultiOffences')
    cy.reload()
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.personalDetailsTitle().should('have.text', 'Personal details')
    cy.get('#personal-details .govuk-summary-list').getSummaryList().should('deep.equal', {
      Name: 'Dylan Adam Armstrong',
      Gender: 'Female',
      'Date of birth': '17 November 1994 (27 years old)',
      PNC: 'A/8404713BA',
      'Main address': 'No fixed abode: Homeless - rough sleepingStart date: 3 February 2022',
    })
  })

  it('Sentence visible on page', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.sentenceTitle().should('have.text', 'Sentence')
    cy.get('#sentence .govuk-summary-list').getSummaryList().should('deep.equal', {
      Offence: 'Common assault and battery Contrary to section 39 of the Criminal Justice Act 1988.',
      Order: 'SA2020 Suspended Sentence Order (6 Months) Start date: 1 September 2021 End date: 28 September 2021',
      'Licence conditions':
        'Standard licence conditions apply. View the Licence conditions policy framework (opens in a new tab) Additional licence conditions There are no additional licence conditions to display',
      Requirements: 'Unpaid Work: Regular 100 Hours',
    })
  })

  it('Sentence with licence conditions visible on page', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    cy.task('stubGetUnallocatedCase', {
      licenceConditions: [
        {
          mainCategory: 'Curfew Arrangement',
          subCategory:
            'Confine yourself to an address approved by your supervising officer between the hours of [TIME] and [TIME] daily unless otherwise authorised by your supervising officer. This condition will be reviewed by your supervising officer on a WEEKLY basis and may be amended or removed if it is felt that the level of risk that you present has reduced appropriately.',
        },
        {
          mainCategory: 'Drug Testing Condition',
          subCategory:
            'NOTIFY YOUR SUPERVISING OFFICER IF YOU upload, add, modify or stream any material on any site or app related to PODCASTS',
        },
      ],
    })
    cy.reload()
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.sentenceTitle().should('have.text', 'Sentence')
    cy.get('#sentence .govuk-summary-list').getSummaryList().should('deep.equal', {
      Offence: 'Common assault and battery Contrary to section 39 of the Criminal Justice Act 1988.',
      Order: 'SA2020 Suspended Sentence Order (6 Months) Start date: 1 September 2021 End date: 28 September 2021',
      'Licence conditions':
        'Standard licence conditions apply. View the Licence conditions policy framework (opens in a new tab) Additional licence conditions Curfew Arrangement Confine yourself to an address approved by your supervising officer between the hours of [TIME] and [TIME] daily unless otherwise authorised by your supervising officer. This condition will be reviewed by your supervising officer on a WEEKLY basis and may be amended or removed if it is felt that the level of risk that you present has reduced appropriately. Imposed (release) date: Drug Testing Condition NOTIFY YOUR SUPERVISING OFFICER IF YOU upload, add, modify or stream any material on any site or app related to PODCASTS Imposed (release) date:',
      Requirements: 'Unpaid Work: Regular 100 Hours',
    })
  })

  it('No requirements sentence visible on page', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    cy.task('stubGetUnallocatedCaseNoRequirements')
    cy.reload()
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.sentenceTitle().should('have.text', 'Sentence')
    cy.get('#sentence .govuk-summary-list').getSummaryList().should('deep.equal', {
      Offence: 'Common assault and battery Contrary to section 39 of the Criminal Justice Act 1988.',
      Order: 'SA2020 Suspended Sentence Order (6 Months) Start date: 1 September 2021 End date: 28 September 2021',
      'Licence conditions':
        'Standard licence conditions apply. View the Licence conditions policy framework (opens in a new tab) Additional licence conditions There are no additional licence conditions to display',
      Requirements: 'There are no requirements to display.',
    })
  })

  it('Sentence visible on page when invalid end date', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    cy.task('stubGetUnallocatedCaseInvalidEndDate')
    cy.reload()
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.sentenceTitle().should('have.text', 'Sentence')
    cy.get('#sentence .govuk-summary-list').getSummaryList().should('deep.equal', {
      Offence: 'Common assault and battery Contrary to section 39 of the Criminal Justice Act 1988.',
      Order: 'SA2020 Suspended Sentence Order Start date: 1 September 2021 End date: Invalid Date',
      'Licence conditions':
        'Standard licence conditions apply. View the Licence conditions policy framework (opens in a new tab) Additional licence conditions There are no additional licence conditions to display',
      Requirements: 'Unpaid Work: Regular 100 Hours',
    })
  })

  it('Sentence visible on page with multiple offences and requirements', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    cy.task('stubGetUnallocatedCaseMultiOffences')
    cy.reload()
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.sentenceTitle().should('have.text', 'Sentence')
    cy.get('#sentence .govuk-summary-list').getSummaryList().should('deep.equal', {
      Offence:
        'Common assault and battery Contrary to section 39 of the Criminal Justice Act 1988. Attempt theft from the person of another Contrary to section 1(1) of the Criminal Attempts Act 1981. Assault by beating Contrary to section 39 of the Criminal Justice Act 1988.',
      Order: 'SA2020 Suspended Sentence Order (8 Months) Start date: 2 September 2021 End date: 1 December 2021',
      'Licence conditions':
        'Standard licence conditions apply. View the Licence conditions policy framework (opens in a new tab) Additional licence conditions There are no additional licence conditions to display',
      Requirements:
        'Unpaid Work: Regular 100 Hours Rehabilitation Activity Requirement (RAR): Regular 20 Days Court - Accredited Programme - Building Better Relationships: Regular 20 Days',
    })
  })

  it('Risk V1 visible on page', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.riskTitle().should('have.text', 'Risk')
    cy.get('#risk .govuk-summary-list').getSummaryList().should('deep.equal', {
      'Risk assessment': 'OGRS LOW 26% Static ROSH VERY HIGH Static RSR HIGH 8.5% Static',
      'Active risk registrations': 'ALT Under MAPPA Arrangements, Suicide/self-harm',
      OASys: 'CHECK OASYS Uploaded 27 January 2022',
    })
    cy.get('#risk .predictor-badge--very-high').should('exist')
    cy.get('#risk .predictor-badge--low').should('exist')
    cy.get('#risk .predictor-badge--high').should('exist')
  })

  it('Risk V2 visible on page', () => {
    cy.task('stubGetRiskV2')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.riskTitle().should('have.text', 'Risk')
    cy.get('#risk .govuk-summary-list').getSummaryList().should('deep.equal', {
      'Risk assessment':
        'All Reoffending Predictor MEDIUM 16% Dynamic RISK OF SERIOUS HARM VERY HIGH Static Combined Serious Reoffending Predictor HIGH 0.6% Dynamic',
      'Active risk registrations': 'ALT Under MAPPA Arrangements, Suicide/self-harm',
      OASys: 'CHECK OASYS Uploaded 27 January 2022',
    })

    cy.get('#risk .predictor-badge--very-high').should('exist')
    cy.get('#risk .predictor-badge--medium').should('exist')
    cy.get('#risk .predictor-badge--high').should('exist')
  })

  it('Unavailable Risk visible on page', () => {
    cy.task('stubGetRiskV1', {
      activeRegistrations: [],
      inactiveRegistrations: [],
      risk: {
        roshRisk: {
          overallRisk: 'UNAVAILABLE',
          riskInCommunity: {},
        },
        groupReconvictionScore: {
          scoreLevel: 'UNAVAILABLE',
          percentageScore: -2147483648,
        },
        riskOfSeriousRecidivismScore: {
          scoreLevel: 'UNAVAILABLE',
          percentageScore: -2147483648,
        },
      },
    })
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    cy.task('stubGetUnallocatedCase', {
      risk: { roshLevel: 'UNAVAILABLE', rsrLevel: 'UNAVAILABLE', ogrsScore: null },
      activeRiskRegistration: null,
    })
    cy.reload()
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.riskTitle().should('have.text', 'Risk')
    cy.get('#risk .govuk-summary-list').getSummaryList().should('deep.equal', {
      'Risk assessment': 'OGRS NOT APPLICABLE Static ROSH NOT APPLICABLE Static RSR NOT APPLICABLE Static',
      'Active risk registrations': 'There are no active registrations.',
      OASys: 'CHECK OASYS Uploaded 27 January 2022',
    })

    cy.get('#risk .predictor-badge--default').should('have.length', 3)
  })

  it('Not Found Risk visible on page', () => {
    cy.task('stubGetRiskV1', {
      activeRegistrations: [],
      inactiveRegistrations: [],
      risk: {
        roshRisk: {
          overallRisk: 'NOT_FOUND',
          riskInCommunity: {},
        },
        groupReconvictionScore: {
          scoreLevel: 'NOT_FOUND',
          percentageScore: -2147483648,
        },
        riskOfSeriousRecidivismScore: {
          scoreLevel: 'NOT_FOUND',
          percentageScore: -2147483648,
        },
      },
    })
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    cy.task('stubGetUnallocatedCase', {
      risk: { roshLevel: 'NOT_FOUND', rsrLevel: 'NOT_FOUND', ogrsScore: null },
      activeRiskRegistration: null,
    })
    cy.reload()
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.riskTitle().should('have.text', 'Risk')
    cy.get('#risk .govuk-summary-list').getSummaryList().should('deep.equal', {
      'Risk assessment': 'OGRS UNKNOWN Static ROSH UNKNOWN Static RSR UNKNOWN Static',
      OASys: 'CHECK OASYS Uploaded 27 January 2022',
      'Active risk registrations': 'There are no active registrations.',
    })
    cy.get('#risk .predictor-badge--default').should('have.length', 3)
  })

  it('Documents visible on page', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.associatedDocumentsTitle().should('have.text', 'Documents')
    cy.get('#case-details .govuk-body-m')
      .first()
      .should(
        'have.text',
        'All documents related to the current and previous events are listed on\n' +
          '                            the Documents screen.',
      )
    cy.get('#case-details .govuk-body-m')
      .last()
      .should('have.text', 'You can sort by date, event, document type, or name.')
  })

  it('Documents visible on page with no reports or assessments', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    cy.task('stubGetUnallocatedCaseMultiOffences')
    cy.reload()
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.associatedDocumentsTitle().should('have.text', 'Documents')
    cy.get('#case-details .govuk-body-m')
      .first()
      .should(
        'have.text',
        'All documents related to the current and previous events are listed on\n' +
          '                            the Documents screen.',
      )
    cy.get('#case-details .govuk-body-m')
      .last()
      .should('have.text', 'You can sort by date, event, document type, or name.')
  })

  it('Breadcrumbs visible on page', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.breadCrumbs().should('contain', 'Home').and('contain', 'Unallocated cases')
  })

  it('Instructions textArea should be visible on page', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.instructionsTextArea().should('exist')
  })

  it('Documents page link exists', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.associatedDocumentsLink().should('exist')
  })

  it('Risk page link exists', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.associatedRiskLink().should('exist')
  })

  it('entering link in allocation notes errors', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.instructionsTextArea().type('https://bbc.co.uk/noway')
    cy.get(`#1`).click()
    summaryPage
      .errorMessage()
      .trimTextContent()
      .should('equal', 'Error: You cannot include links in the allocation notes')
  })

  it('entering link without scheme but with www in allocation notes errors', () => {
    cy.task('stubGetRiskV1')
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.instructionsTextArea().type('www.bbc.co.uk/noway')
    cy.get(`#1`).click()
    summaryPage
      .errorMessage()
      .trimTextContent()
      .should('equal', 'Error: You cannot include links in the allocation notes')
  })

  it('when lao case restricted label visible', () => {
    cy.task('stubGetRiskV1')
    cy.task('stubForLaoStatus', { crn: 'J678910', response: true })
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryRestrictedPage)
    summaryPage.restrictedStatusBadge().should('exist')
  })

  it('when lao case restricted hint text amended', () => {
    cy.task('stubGetRiskV1')
    cy.task('stubForLaoStatus', { crn: 'J678910', response: true })
    cy.visit('/pdu/PDU1/J678910/convictions/1/case-view')
    const summaryPage = Page.verifyOnPage(SummaryRestrictedPage)
    summaryPage
      .restrictedStatusAllocationNotesHintText()
      .should(
        'contain.text',
        'These notes will be saved as an SPO Oversight contact in NDelius, which you can review and update before saving. Do not include links in the notes.',
      )
  })
})
