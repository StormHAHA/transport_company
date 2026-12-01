import { useTranslation } from 'react-i18next'
import { useOutletContext } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function HomePage() {
  const { t } = useTranslation()
  const { menu } = useAuth()
  const { onSelect } = useOutletContext()

  return (
    <div className="py-8">
      <div className="mb-8 text-center">
        <h1 className="mb-2 text-2xl font-semibold">{t('app.name')}</h1>
        <p className="text-muted">{t('home.hint')}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {menu.map((group) => (
          <section key={group.id} className="rounded-xl border border-line bg-surface p-4 shadow-sm">
            <h2 className="mb-2 font-semibold">{group.title}</h2>
            <ul className="flex flex-col">
              {group.children.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => onSelect(item)}
                    className="w-full cursor-pointer rounded px-2 py-1 text-left text-accent hover:bg-accent-soft"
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
