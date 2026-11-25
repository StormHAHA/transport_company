import { useTranslation } from 'react-i18next'
import { DEFAULT_SETTINGS, useSettings } from '../context/SettingsContext.jsx'
import { LANGUAGES } from '../i18n.js'

const FONT_SIZES = [
  [14, 'settings.size14'],
  [16, 'settings.size16'],
  [18, 'settings.size18'],
  [20, 'settings.size20'],
]

const FONT_FAMILIES = [
  ['system', 'settings.fontSystem'],
  ['serif', 'settings.fontSerif'],
  ['mono', 'settings.fontMono'],
]

const THEMES = [
  ['light', 'settings.themeLight'],
  ['dark', 'settings.themeDark'],
]

const BACKGROUNDS = [
  ['gray', 'settings.bgGray'],
  ['blue', 'settings.bgBlue'],
  ['green', 'settings.bgGreen'],
  ['sand', 'settings.bgSand'],
]

export default function SettingsPage() {
  const { settings, updateSettings } = useSettings()
  const { t, i18n } = useTranslation()

  function group(legend, name, options) {
    return (
      <fieldset>
        <legend>{t(legend)}</legend>
        {options.map(([value, label]) => (
          <label key={value} className="inline">
            <input type="radio" name={name} checked={settings[name] === value} onChange={() => updateSettings({ [name]: value })} />
            {t(label)}
          </label>
        ))}
      </fieldset>
    )
  }

  function reset() {
    updateSettings(DEFAULT_SETTINGS)
    i18n.changeLanguage('ru')
  }

  return (
    <section className="window view narrow">
      <div className="window-title">{t('settings.title')}</div>
      <div className="window-body">
        <fieldset>
          <legend>{t('settings.language')}</legend>
          {LANGUAGES.map(([code, name]) => (
            <label key={code} className="inline" lang={code}>
              <input type="radio" name="language" checked={i18n.resolvedLanguage === code} onChange={() => i18n.changeLanguage(code)} />
              {name}
            </label>
          ))}
          <p className="muted hint">{t('settings.dataNote')}</p>
        </fieldset>
        {group('settings.fontSize', 'fontSize', FONT_SIZES)}
        {group('settings.fontFamily', 'fontFamily', FONT_FAMILIES)}
        {group('settings.theme', 'theme', THEMES)}
        {group('settings.background', 'background', BACKGROUNDS)}
        <div className="buttons">
          <button onClick={reset}>{t('settings.reset')}</button>
        </div>
      </div>
    </section>
  )
}
