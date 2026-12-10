import Offence from './Offence'
import Requirement from './Requirement'
import Document from './Document'
import Assessment from './Assessment'
import Address from './Address'
import LicenceCondition from './LicenceCondition'

export default interface Allocation {
  name: string
  crn: string
  tier: string
  provisionalTier: boolean
  gender?: string
  dateOfBirth: string
  age: number
  nextAppointmentDate?: string
  offences: Offence[]
  expectedSentenceEndDate: string
  requirements: Requirement[]
  licenceConditions: LicenceCondition[]
  pncNumber: string
  courtReport: Document
  cpsPack: Document
  assessment: Assessment
  caseType: string
  preConvictionDocument: Document
  address?: Address
  sentenceLength: string
  convictionNumber: number
  outOfAreaTransfer: boolean
}
