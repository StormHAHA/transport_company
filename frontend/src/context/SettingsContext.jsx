import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { storage } from '../utils/storage.js'

const SettingsContext = createContext(null)

const SETTINGS_KEY = 'settings'
export const DEFAULT_SETTINGS = { fontSize: 16, fontFamily: 'system', theme: 'light', background: 'gray' }

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => ({ ...DEFAULT_SETTINGS, ...storage.getJSON(SETTINGS_KEY, {}) }))

  useEffect(() => {
    const html = document.documentElement
    html.style.fontSize = settings.fontSize + 'px'
    html.dataset.theme = settings.theme
    html.dataset.font = settings.fontFamily
    html.dataset.bg = settings.background
    storage.setJSON(SETTINGS_KEY, settings)
  }, [settings])

  const value = useMemo(
    () => ({ settings, updateSettings: (patch) => setSettings((s) => ({ ...s, ...patch })) }),
    [settings],
  )
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings вызван вне SettingsProvider')
  return ctx
}
