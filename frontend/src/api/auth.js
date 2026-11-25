import { http } from './client.js'

export const login = (login, password) => http.post('/login', { login, password })

export const changePassword = (oldPassword, newPassword) =>
  http.post('/password', { old_password: oldPassword, new_password: newPassword })

export const getMenu = () => http.get('/menu')
