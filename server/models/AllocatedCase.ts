import Address from './Address'
import Manager from './Manager'
import LicenceCondition from './LicenceCondition'

export default interface AllocatedCase {
  name: string
  crn: string
  tier: string
  provisionalTier: boolean
  gender?: string
  dateOfBirth: string
  age: number
  manager?: Manager
  nextAppointmentDate?: string
  activeEvents: AllocatedEvent[]
  pncNumber: string
  address?: Address
  outOfAreaTransfer: boolean
  type: string
}

interface AllocatedEvent {
  number: number
  failureToComplyCount: number
  failureToComplyStartDate?: string
  sentence?: AllocatedEventSentence
  offences: AllocatedEventOffences[]
  requirements: AllocatedEventRequirement[]
  licenceConditions: LicenceCondition[]
}

interface AllocatedEventRequirement {
  mainCategory: string
  subCategory: string
  length: string
}
interface AllocatedEventOffences {
  mainCategory: string
  subCategory: string
  mainOffence: boolean
}

interface AllocatedEventSentence {
  description: string
  startDate: string
  endDate: string
  length: string
}
