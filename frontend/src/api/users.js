import { http } from './client.js'

export const listUsers = () => http.get('/users')

export const createUser = (user) => http.post('/users', user)

export const updateUser = (id, user) => http.put('/users/' + id, user)

export const deleteUser = (id) => http.del('/users/' + id)
