import { http } from './client.js'

const path = (table) => '/tables/' + encodeURIComponent(table)

export const getMeta = (table) => http.get(path(table) + '/meta')

export const listRows = (table, query) =>
  http.get(path(table) + (query ? '?q=' + encodeURIComponent(query) : '')).then((res) => res.rows)

export const getLookup = (table, column) => http.get(path(table) + '/lookup/' + encodeURIComponent(column))

export const createRow = (table, values) => http.post(path(table), values)

export const updateRow = (table, id, values) => http.put(path(table) + '/' + id, values)

export const deleteRow = (table, id) => http.del(path(table) + '/' + id)
