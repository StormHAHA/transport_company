import { http } from './client.js'

export const getDocument = (code) => http.get('/documents/' + encodeURIComponent(code))

export const runSql = (sql) => http.post('/sql', { sql })
