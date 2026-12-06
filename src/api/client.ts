import createClient, { type Middleware } from 'openapi-fetch'
import { getAccessToken } from '../auth/oidc'
import { ApiError, type Problem } from './errors'
import type { paths } from './schema'

/**
 * Spring expects flat `page=0&size=20&sort=name,asc`, while OpenAPI describes them as one
 * `pageable` object. The serializer flattens it; sort may repeat.
 */
export function serializeQuery(params: Record<string, unknown>): string {
  const out = new URLSearchParams()
  const add = (k: string, v: unknown) => {
    if (v === undefined || v === null || v === '') return
    if (Array.isArray(v)) v.forEach((x) => add(k, x))
    else out.append(k, String(v))
  }
  for (const [k, v] of Object.entries(params)) {
    if (k === 'pageable' && v && typeof v === 'object') for (const [pk, pv] of Object.entries(v)) add(pk, pv)
    else add(k, v)
  }
  return out.toString()
}

export const api = createClient<paths>({
  baseUrl: window.location.origin,
  querySerializer: serializeQuery,
})

const bearer: Middleware = {
  async onRequest({ request }) {
    const token = await getAccessToken()
    if (token) request.headers.set('Authorization', `Bearer ${token}`)
    return request
  },
}
api.use(bearer)

type Result<T> = { data?: T; error?: unknown; response: Response }

/** Unwraps an openapi-fetch result: data on 2xx, an ApiError (with Problem Details) otherwise. */
export async function call<T>(p: Promise<Result<T>>): Promise<T> {
  const { data, error, response } = await p
  if (!response.ok) throw new ApiError(response.status, (error ?? {}) as Problem)
  return data as T
}
