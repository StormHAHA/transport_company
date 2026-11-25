import { http } from './client.js'

export const getAnalytics = (from, to) => {
  const params = new URLSearchParams()
  if (from) params.set('date_from', from)
  if (to) params.set('date_to', to)
  return http.get('/analytics?' + params)
}
