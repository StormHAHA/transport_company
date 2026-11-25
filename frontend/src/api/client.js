import i18n from '../i18n.js'
import { storage } from '../utils/storage.js'

const BASE_URL = '/api/v1'
const TOKEN_KEY = 'token'

export class ApiError extends Error {
  constructor(status, message, field) {
    super(message)
    this.status = status
    this.field = field
  }
}

let onUnauthorized = () => {}

export function setOnUnauthorized(fn) {
  onUnauthorized = fn
}

export const getToken = () => storage.get(TOKEN_KEY)
export const setToken = (token) => (token ? storage.set(TOKEN_KEY, token) : storage.remove(TOKEN_KEY))

async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json', 'Accept-Language': i18n.resolvedLanguage || 'ru' }
  const token = getToken()
  if (token) headers.Authorization = 'Bearer ' + token

  let res
  try {
    res = await fetch(BASE_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, i18n.t('common.serverDown'))
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    if (res.status === 401 && path !== '/login') onUnauthorized()
    throw new ApiError(res.status, data.error || i18n.t('common.httpError', { status: res.status }), data.field)
  }
  return data
}

export const http = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  del: (path) => request('DELETE', path),
}
