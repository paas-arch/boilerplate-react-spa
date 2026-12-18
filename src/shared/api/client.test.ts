import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiRequest } from './client'

function stubFetch() {
  const fetchMock = vi.fn().mockResolvedValue(new Response('{"ok":true}', { status: 200 }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('apiRequest', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('отправляет объект как JSON', async () => {
    const fetchMock = stubFetch()
    await apiRequest('/api/v1/x', { method: 'PATCH', body: { a: 1 } })
    const init = fetchMock.mock.calls[0][1] as RequestInit
    expect(init.method).toBe('PATCH')
    expect(init.body).toBe('{"a":1}')
    expect(init.headers).toMatchObject({ 'Content-Type': 'application/json' })
  })

  it('отправляет FormData как есть, без Content-Type', async () => {
    const fetchMock = stubFetch()
    const form = new FormData()
    form.append('file', 'x')
    await apiRequest('/api/v1/upload', { method: 'POST', body: form })
    const init = fetchMock.mock.calls[0][1] as RequestInit
    expect(init.body).toBe(form)
    expect(init.headers).not.toHaveProperty('Content-Type')
  })
})
