// Refreshes openapi/jobs-service.json from a running jobs-service and regenerates src/api/schema.d.ts.
// Without a running backend: `npx openapi-typescript openapi/jobs-service.json -o src/api/schema.d.ts`.
import { execSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const url = process.env.OPENAPI_URL ?? 'http://localhost:8081/v3/api-docs'
const res = await fetch(url)
if (!res.ok) throw new Error(`${url} -> ${res.status}`)
writeFileSync('openapi/jobs-service.json', JSON.stringify(await res.json(), null, 2) + '\n')
execSync('npx openapi-typescript openapi/jobs-service.json -o src/api/schema.d.ts', { stdio: 'inherit' })
