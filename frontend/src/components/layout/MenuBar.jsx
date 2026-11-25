import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext.jsx'

export default function MenuBar({ onSelect }) {
  const { user, menu, logout } = useAuth()
  const { t } = useTranslation()
  const [openId, setOpenId] = useState(null)
  const barRef = useRef(null)

  useEffect(() => {
    const onClick = (e) => {
      if (barRef.current && !barRef.current.contains(e.target)) setOpenId(null)
    }
    const onKey = (e) => e.key === 'Escape' && setOpenId(null)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  function choose(item) {
    setOpenId(null)
    onSelect(item)
  }

  return (
    <header className="menubar" ref={barRef}>
      <nav className="menu-items" aria-label={t('app.mainMenu')}>
        {menu.map((group) => (
          <div key={group.id} className="menu-group">
            <button
              className={'menu-top' + (openId === group.id ? ' active' : '')}
              aria-expanded={openId === group.id}
              onClick={() => setOpenId(openId === group.id ? null : group.id)}
              onMouseEnter={() => openId !== null && setOpenId(group.id)}
            >
              {group.title}
            </button>
            {openId === group.id && (
              <div className="menu-dropdown">
                {group.children.map((item) => (
                  <button key={item.id} className="menu-item" onClick={() => choose(item)}>
                    {item.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
      <div className="menu-user">
        <span>
          {user.full_name} <span className="muted">({t('roles.' + user.role, { defaultValue: user.role })})</span>
        </span>
        <button onClick={logout}>{t('common.logout')}</button>
      </div>
    </header>
  )
}
