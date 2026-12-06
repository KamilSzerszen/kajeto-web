import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, call } from './client'
import type {
  Client, ClientInput, Job, JobInput, JobStatus, JobUpdate, Page, Payment, PaymentInput, PaymentUpdate,
  ShoppingInput, ShoppingItem, Summary,
} from './types'

export const keys = {
  jobs: (q = '') => ['jobs', q] as const,
  job: (id: string) => ['job', id] as const,
  clients: (q = '') => ['clients', q] as const,
  payments: (jobId: string) => ['payments', jobId] as const,
  summary: ['summary'] as const,
  shopping: (store = '') => ['shopping', store] as const,
  jobShopping: (jobId: string) => ['job-shopping', jobId] as const,
}

const uuid = () => crypto.randomUUID()

/** Anything money- or list-related may change after a write; refetching everything is cheap here. */
function useInvalidateAll() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries()
}

export const useJobs = (q = '') =>
  useQuery({
    queryKey: keys.jobs(q),
    queryFn: () => call(api.GET('/api/v1/jobs', { params: { query: { q: q || undefined, pageable: { size: 100 } } } })) as Promise<Page<Job>>,
  })
export const useJob = (id: string) =>
  useQuery({ queryKey: keys.job(id), queryFn: () => call(api.GET('/api/v1/jobs/{id}', { params: { path: { id } } })) as Promise<Job> })
export const useClients = (q = '') =>
  useQuery({
    queryKey: keys.clients(q),
    queryFn: () => call(api.GET('/api/v1/clients', { params: { query: { q: q || undefined, pageable: { size: 20, sort: ['name,asc'] } } } })) as Promise<Page<Client>>,
  })
export const useSummary = () =>
  useQuery({ queryKey: keys.summary, queryFn: () => call(api.GET('/api/v1/payments/summary')) as Promise<Summary> })
export const usePayments = (jobId: string) =>
  useQuery({
    queryKey: keys.payments(jobId),
    queryFn: () => call(api.GET('/api/v1/jobs/{jobId}/payments', { params: { path: { jobId } } })) as Promise<Payment[]>,
  })
export const useShopping = (store = '') =>
  useQuery({
    queryKey: keys.shopping(store),
    queryFn: () =>
      call(api.GET('/api/v1/shopping-items', { params: { query: { store: store || undefined, pageable: { size: 100 } } } })) as Promise<Page<ShoppingItem & { jobId?: string; store?: string; quantity?: number; unit?: string }>>,
  })
export const useJobShopping = (jobId: string) =>
  useQuery({
    queryKey: keys.jobShopping(jobId),
    queryFn: () =>
      call(api.GET('/api/v1/jobs/{jobId}/shopping-items', { params: { path: { jobId } } })) as Promise<Array<ShoppingItem & { store?: string; quantity?: number; unit?: string }>>,
  })

export function useCreateClient() {
  return useMutation({
    mutationFn: (b: ClientInput) => call(api.POST('/api/v1/clients', { body: { id: uuid(), ...b } })) as Promise<Client>,
  })
}
export function useCreateJob() {
  const inv = useInvalidateAll()
  return useMutation({
    mutationFn: (b: JobInput) => call(api.POST('/api/v1/jobs', { body: { id: uuid(), ...b } })) as Promise<Job>,
    onSuccess: inv,
  })
}
export function useUpdateJob(id: string) {
  const inv = useInvalidateAll()
  return useMutation({
    mutationFn: (b: JobUpdate) => call(api.PUT('/api/v1/jobs/{id}', { params: { path: { id } }, body: b })) as Promise<Job>,
    onSuccess: inv,
  })
}
export function useChangeStatus(id: string) {
  const inv = useInvalidateAll()
  return useMutation({
    mutationFn: (b: { status: JobStatus; version: number }) =>
      call(api.POST('/api/v1/jobs/{id}/status', { params: { path: { id } }, body: b })) as Promise<Job>,
    onSuccess: inv,
  })
}
export function useDeleteJob(id: string) {
  const inv = useInvalidateAll()
  return useMutation({
    mutationFn: () => call(api.DELETE('/api/v1/jobs/{id}', { params: { path: { id } } })),
    onSuccess: inv,
  })
}
export function useAddPayment(jobId: string) {
  const inv = useInvalidateAll()
  return useMutation({
    mutationFn: (b: PaymentInput) =>
      call(api.POST('/api/v1/jobs/{jobId}/payments', { params: { path: { jobId } }, body: { id: uuid(), ...b } })) as Promise<Payment>,
    onSuccess: inv,
  })
}
export function useUpdatePayment() {
  const inv = useInvalidateAll()
  return useMutation({
    mutationFn: ({ id, ...b }: PaymentUpdate & { id: string }) =>
      call(api.PUT('/api/v1/payments/{id}', { params: { path: { id } }, body: b })) as Promise<Payment>,
    onSuccess: inv,
  })
}
export function useDeletePayment() {
  const inv = useInvalidateAll()
  return useMutation({
    mutationFn: (id: string) => call(api.DELETE('/api/v1/payments/{id}', { params: { path: { id } } })),
    onSuccess: inv,
  })
}
export function useAddShoppingItem() {
  const inv = useInvalidateAll()
  return useMutation({
    mutationFn: (b: ShoppingInput) => call(api.POST('/api/v1/shopping-items', { body: { id: uuid(), ...b } })),
    onSuccess: inv,
  })
}
export function useSetBought() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, bought, version }: { id: string; bought: boolean; version: number }) =>
      call(api.PATCH('/api/v1/shopping-items/{id}', { params: { path: { id } }, body: { bought, version } })),
    // The list shows only items not bought yet, so ticking one removes it right away.
    onMutate: async ({ id, bought }) => {
      if (!bought) return
      await qc.cancelQueries({ queryKey: ['shopping'] })
      qc.setQueriesData<Page<ShoppingItem>>({ queryKey: ['shopping'] }, (p) =>
        p ? { ...p, content: p.content.filter((i) => i.id !== id) } : p,
      )
    },
    onSettled: () => qc.invalidateQueries(),
  })
}
