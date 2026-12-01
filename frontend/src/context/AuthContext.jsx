import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import * as authApi from '../api/auth.js'
import { getToken, setOnUnauthorized, setToken } from '../api/client.js'
import { useOnFocus } from '../hooks/useOnFocus.js'
import { storage } from '../utils/storage.js'

const AuthContext = createContext(null)

const USER_KEY = 'user'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (getToken() ? storage.getJSON(USER_KEY, null) : null))
  const [menu, setMenu] = useState([])
  const [menuError, setMenuError] = useState('')
  const { i18n } = useTranslation()
  const lang = i18n.resolvedLanguage

  const logout = useCallback(() => {
    setToken(null)
    storage.remove(USER_KEY)
    setUser(null)
    setMenu([])
  }, [])

  useEffect(() => setOnUnauthorized(logout), [logout])

  // меню и права перечитываются без перезагрузки страницы
  const refreshMenu = useCallback(
    () =>
      authApi
        .getMenu()
        .then((m) => {
          setMenu(m)
          setMenuError('')
        })
        .catch((err) => setMenuError(err.message)),
    [],
  )

  useEffect(() => {
    if (user) refreshMenu()
  }, [user, lang, refreshMenu])

  useOnFocus(refreshMenu, Boolean(user))

  const login = useCallback(async (loginName, password) => {
    const res = await authApi.login(loginName, password)
    setToken(res.token)
    storage.setJSON(USER_KEY, res.user)
    setUser(res.user)
  }, [])

  const updateUser = useCallback((patch) => {
    setUser((u) => {
      const next = { ...u, ...patch }
      storage.setJSON(USER_KEY, next)
      return next
    })
  }, [])

  const value = useMemo(
    () => ({ user, menu, menuError, login, logout, refreshMenu, updateUser }),
    [user, menu, menuError, login, logout, refreshMenu, updateUser],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth вызван вне AuthProvider')
  return ctx
}
