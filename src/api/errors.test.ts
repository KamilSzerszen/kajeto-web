import { ApiError, plMessage, problemToFieldErrors } from './errors'

const validation = new ApiError(400, {
  title: 'Validation failed',
  errors: [
    { field: 'email', message: 'must be a well-formed email address' },
    { field: 'name', message: 'must not be blank' },
    { field: 'name', message: 'second message is ignored' },
  ],
})

describe('problemToFieldErrors', () => {
  it('maps 400 Problem Details to fields (first message wins)', () => {
    expect(problemToFieldErrors(validation)).toEqual({
      email: 'must be a well-formed email address',
      name: 'must not be blank',
    })
  })
  it('adds a prefix for nested forms', () => {
    expect(Object.keys(problemToFieldErrors(validation, 'client.'))).toEqual(['client.email', 'client.name'])
  })
  it('ignores other statuses and non-API errors', () => {
    expect(problemToFieldErrors(new ApiError(409))).toEqual({})
    expect(problemToFieldErrors(new Error('x'))).toEqual({})
  })
})

describe('plMessage', () => {
  it('translates known messages and keeps unknown ones', () => {
    expect(plMessage('must not be blank')).toBe('To pole jest wymagane')
    expect(plMessage('something new')).toBe('something new')
  })
})
