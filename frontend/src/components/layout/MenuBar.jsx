import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext.jsx'
import Button from '../ui/Button.jsx'

export default function MenuBar({ onSelect }) {
  const { user, menu, logout } = useAuth()
  const { t } = useTranslation()

  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-3 py-1">
      <nav className="flex flex-wrap" aria-label={t('app.mainMenu')}>
        {menu.map((group) => (
          <Menu key={group.id} as="div" className="relative">
            <MenuButton className="cursor-pointer rounded-md px-3 py-2 hover:bg-surface-2 data-open:bg-accent-soft data-open:text-accent">
              {group.title}
            </MenuButton>
            <MenuItems
              anchor="bottom start"
              className="z-40 mt-1 min-w-60 rounded-lg border border-line bg-surface p-1 shadow-lg focus:outline-none"
            >
              {group.children.map((item) => (
                <MenuItem key={item.id}>
                  <button
                    onClick={() => onSelect(item)}
                    className="block w-full cursor-pointer rounded px-3 py-1.5 text-left data-focus:bg-accent-soft"
                  >
                    {item.title}
                  </button>
                </MenuItem>
              ))}
            </MenuItems>
          </Menu>
        ))}
      </nav>
      <div className="flex items-center gap-3 text-sm">
        <span>
          {user.full_name} <span className="text-muted">({t('roles.' + user.role, { defaultValue: user.role })})</span>
        </span>
        <Button size="sm" onClick={logout}>
          {t('common.logout')}
        </Button>
      </div>
    </header>
  )
}
