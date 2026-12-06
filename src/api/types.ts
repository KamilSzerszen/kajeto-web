import type { components } from './schema'

type S = components['schemas']
type Req<T, K extends keyof T> = T & Required<Pick<T, K>>

export type JobStatus = 'PLANNED' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED'
export type PaymentKind = 'ADVANCE' | 'PAYMENT'

export type Client = Req<S['ClientResponse'], 'id' | 'name' | 'phone' | 'version'>
export type Job = Req<
  S['JobResponse'],
  'id' | 'clientId' | 'title' | 'version' | 'agreedPrice' | 'deposit' | 'paidTotal' | 'toPay' | 'overpaid'
> & { status: JobStatus }
export type Payment = Req<S['PaymentResponse'], 'id' | 'jobId' | 'amount' | 'paidOn' | 'version'> & {
  kind?: PaymentKind
}
export type ShoppingItem = Req<S['ShoppingItemResponse'], 'id' | 'name' | 'bought' | 'version'>
export type Summary = Req<S['PaymentSummaryResponse'], 'toCollect' | 'clientsCount'>

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export type ClientInput = S['ClientRequest']
export type JobInput = S['JobRequest']
export type JobUpdate = S['JobUpdateRequest']
export type PaymentInput = S['PaymentRequest']
export type PaymentUpdate = S['PaymentUpdateRequest']
export type ShoppingInput = S['ShoppingItemRequest']
