import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { pathForItem } from '../../utils/menu.js'
import AboutModal from '../AboutModal.jsx'
import MenuBar from './MenuBar.jsx'

export default function AppLayout() {
  const { logout, menuError } = useAuth()
  const navigate = useNavigate()
  const [aboutOpen, setAboutOpen] = useState(false)

  function onSelect(item) {
    if (item.action === 'logout') return logout()
    if (item.action === 'about') return setAboutOpen(true)
    const path = pathForItem(item)
    if (path) navigate(path)
  }

  return (
    <div className="app">
      <MenuBar onSelect={onSelect} />
      <main className="workspace">
        {menuError && <div className="error">{menuError}</div>}
        <Outlet />
      </main>
      {aboutOpen && <AboutModal onClose={() => setAboutOpen(false)} />}
    </div>
  )
}
