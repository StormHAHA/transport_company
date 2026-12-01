import { Label, Listbox, ListboxButton, ListboxOption, ListboxOptions, Radio, RadioGroup, Field as HField } from '@headlessui/react'
import { useTranslation } from 'react-i18next'
import Button from '../components/ui/Button.jsx'
import { Buttons, inputClass } from '../components/ui/Field.jsx'
import Panel from '../components/ui/Panel.jsx'
import { DEFAULT_SETTINGS, useSettings } from '../context/SettingsContext.jsx'
import { LANGUAGES } from '../i18n.js'
import { cn } from '../utils/cn.js'

const FONT_SIZES = [
  [14, 'settings.size14'],
  [16, 'settings.size16'],
  [18, 'settings.size18'],
  [20, 'settings.size20'],
]

const FONT_FAMILIES = [
  ['system', 'settings.fontSystem', 'font-sans'],
  ['serif', 'settings.fontSerif', 'font-serif'],
  ['mono', 'settings.fontMono', 'font-mono'],
]

const THEMES = [
  ['light', 'settings.themeLight'],
  ['dark', 'settings.themeDark'],
]

const BACKGROUNDS = [
  ['gray', 'settings.bgGray', '#eef0f3'],
  ['blue', 'settings.bgBlue', '#e3ecf7'],
  ['green', 'settings.bgGreen', '#e4f1e8'],
  ['sand', 'settings.bgSand', '#f3eddf'],
]

function Row({ label, hint, children }) {
  return (
    <HField className="grid items-center gap-2 border-b border-line py-3 last:border-b-0 sm:grid-cols-[12rem_1fr]">
      <div>
        <Label className="font-medium">{label}</Label>
        {hint && <p className="text-sm text-muted">{hint}</p>}
      </div>
      <div>{children}</div>
    </HField>
  )
}

function Segmented({ value, onChange, options }) {
  return (
    <RadioGroup value={value} onChange={onChange} className="inline-flex flex-wrap gap-1 rounded-lg border border-line bg-surface-2 p-1">
      {options.map(([v, text]) => (
        <Radio
          key={v}
          value={v}
          className="cursor-pointer rounded-md px-3 py-1.5 text-sm text-muted hover:text-ink data-checked:bg-surface data-checked:text-accent data-checked:shadow-sm data-focus:outline-2 data-focus:outline-accent"
        >
          {text}
        </Radio>
      ))}
    </RadioGroup>
  )
}

function Dropdown({ value, onChange, options, render }) {
  const current = options.find((o) => o[0] === value) ?? options[0]
  return (
    <Listbox value={value} onChange={onChange}>
      <ListboxButton className={cn(inputClass, 'flex max-w-xs cursor-pointer items-center justify-between gap-2 text-left')}>
        {render(current)}
        <span aria-hidden="true" className="text-muted">
          ▾
        </span>
      </ListboxButton>
      <ListboxOptions
        anchor="bottom start"
        className="z-50 mt-1 w-(--button-width) rounded-lg border border-line bg-surface p-1 shadow-lg focus:outline-none"
      >
        {options.map((o) => (
          <ListboxOption
            key={o[0]}
            value={o[0]}
            className="group flex cursor-pointer items-center gap-2 rounded px-2.5 py-1.5 data-focus:bg-accent-soft"
          >
            <span className="w-4 text-accent opacity-0 group-data-selected:opacity-100">✓</span>
            {render(o)}
          </ListboxOption>
        ))}
      </ListboxOptions>
    </Listbox>
  )
}

export default function SettingsPage() {
  const { settings, updateSettings } = useSettings()
  const { t, i18n } = useTranslation()
  const set = (name) => (value) => updateSettings({ [name]: value })
  const tr = (options) => options.map(([v, key]) => [v, t(key)])

  function reset() {
    updateSettings(DEFAULT_SETTINGS)
    i18n.changeLanguage('ru')
  }

  return (
    <Panel title={t('settings.title')} className="max-w-3xl">
      <Row label={t('settings.language')} hint={t('settings.dataNote')}>
        <Segmented value={i18n.resolvedLanguage} onChange={(code) => i18n.changeLanguage(code)} options={LANGUAGES} />
      </Row>
      <Row label={t('settings.theme')}>
        <Segmented value={settings.theme} onChange={set('theme')} options={tr(THEMES)} />
      </Row>
      <Row label={t('settings.fontSize')}>
        <Dropdown value={settings.fontSize} onChange={set('fontSize')} options={FONT_SIZES} render={([, key]) => <span>{t(key)}</span>} />
      </Row>
      <Row label={t('settings.fontFamily')}>
        <Dropdown
          value={settings.fontFamily}
          onChange={set('fontFamily')}
          options={FONT_FAMILIES}
          render={([, key, cls]) => <span className={cls}>{t(key)}</span>}
        />
      </Row>
      <Row label={t('settings.background')}>
        <Dropdown
          value={settings.background}
          onChange={set('background')}
          options={BACKGROUNDS}
          render={([, key, color]) => (
            <span className="flex items-center gap-2">
              <span className="size-4 rounded border border-line" style={{ background: color }} />
              {t(key)}
            </span>
          )}
        />
      </Row>
      <Buttons>
        <Button onClick={reset}>{t('settings.reset')}</Button>
      </Buttons>
    </Panel>
  )
}
