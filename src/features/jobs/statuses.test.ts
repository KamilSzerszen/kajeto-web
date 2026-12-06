import { TRANSITIONS } from './statuses'

it('offers exactly the transitions the backend allows', () => {
  const t = Object.fromEntries(Object.entries(TRANSITIONS).map(([k, v]) => [k, v.map((x) => x.to).sort()]))
  expect(t).toEqual({
    PLANNED: ['CANCELLED', 'IN_PROGRESS'],
    IN_PROGRESS: ['CANCELLED', 'DONE', 'PLANNED'],
    DONE: ['IN_PROGRESS'],
    CANCELLED: ['PLANNED'],
  })
})
