import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { pathForItem } from '../../utils/menu.js'
import AboutModal from '../AboutModal.jsx'
import Alert from '../ui/Alert.jsx'
import ModalPresence from '../ui/ModalPresence.jsx'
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
    <div className="min-h-screen">
      <MenuBar onSelect={onSelect} />
      <main className="mx-auto max-w-[1400px] p-4">
        <Alert>{menuError}</Alert>
        <Outlet context={{ onSelect }} />
      </main>
      <ModalPresence>{aboutOpen && <AboutModal onClose={() => setAboutOpen(false)} />}</ModalPresence>
    </div>
  )
}
