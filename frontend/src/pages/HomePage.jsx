import { useTranslation } from 'react-i18next'
import { useOutletContext } from 'react-router-dom'
import GroupIcon from '../components/GroupIcon.jsx'
import RoadScene from '../components/RoadScene.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function HomePage() {
  const { t } = useTranslation()
  const { menu } = useAuth()
  const { onSelect } = useOutletContext()

  return (
    <div>
      <div className="scene-sky relative mb-4 h-72 overflow-hidden rounded-xl border border-line shadow-sm">
        <RoadScene className="absolute inset-0" />
        <div className="relative p-6">
          <h1 className="mb-1 text-2xl font-semibold text-balance sm:text-3xl">{t('app.name')}</h1>
          <p className="text-muted">{t('home.hint')}</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {menu.map((group, i) => (
          <section key={group.id} className="home-card rounded-xl border border-line bg-surface p-4 shadow-sm" style={{ animationDelay: i * 40 + 'ms' }}>
            <h2 className="mb-2 flex items-center gap-3 font-semibold">
              <GroupIcon id={group.id} />
              {group.title}
            </h2>
            <ul className="flex flex-col">
              {group.children.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => onSelect(item)}
                    className="w-full cursor-pointer rounded px-2 py-1 text-left text-accent transition-colors duration-150 hover:bg-accent-soft"
                  >
                    {item.title}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
