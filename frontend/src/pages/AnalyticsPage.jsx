import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getAnalytics } from '../api/analytics.js'
import ChartCard from '../components/charts/ChartCard.jsx'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import { checkboxClass, inputClass } from '../components/ui/Field.jsx'
import Panel from '../components/ui/Panel.jsx'
import Toolbar from '../components/ui/Toolbar.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import { numberLocale } from '../i18n.js'
import { chartTheme, fleetStateColor, requestStatusColor } from '../utils/chartColors.js'

const AUTO_REFRESH_SEC = 30

const iso = (d) => d.toISOString().slice(0, 10)

const PRESETS = [
  ['analytics.allTime', () => ({ from: '', to: '' })],
  ['analytics.thisYear', () => ({ from: new Date().getFullYear() + '-01-01', to: iso(new Date()) })],
  [
    'analytics.last3Months',
    () => {
      const d = new Date()
      d.setMonth(d.getMonth() - 3)
      return { from: iso(d), to: iso(new Date()) }
    },
  ],
]

const TOP = 10

const num = (v) => Number(v).toLocaleString(numberLocale(), { maximumFractionDigits: 0 })

export default function AnalyticsPage() {
  const { t } = useTranslation()
  const money = (v) => num(v) + ' ' + t('analytics.unitRub')
  const { settings } = useSettings()
  const theme = chartTheme(settings.theme)
  const [period, setPeriod] = useState({ from: '', to: '' })
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [auto, setAuto] = useState(false)
  const [updatedAt, setUpdatedAt] = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    return getAnalytics(period.from, period.to)
      .then((res) => {
        setData(res)
        setError('')
        setUpdatedAt(new Date())
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [period])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    if (!auto) return
    const timer = setInterval(load, AUTO_REFRESH_SEC * 1000)
    return () => clearInterval(timer)
  }, [auto, load])

  const kpi = data?.kpi
  return (
    <Panel title={t('analytics.title')}>
      <Toolbar>
        <label className="flex items-center gap-1.5">
          <span className="text-sm text-muted">{t('analytics.from')}</span>
          <input type="date" className={inputClass + ' w-auto'} value={period.from} onChange={(e) => setPeriod({ ...period, from: e.target.value })} />
        </label>
        <label className="flex items-center gap-1.5">
          <span className="text-sm text-muted">{t('analytics.to')}</span>
          <input type="date" className={inputClass + ' w-auto'} value={period.to} onChange={(e) => setPeriod({ ...period, to: e.target.value })} />
        </label>
        {PRESETS.map(([title, make]) => (
          <Button key={title} onClick={() => setPeriod(make())}>
            {t(title)}
          </Button>
        ))}
        <Button variant="primary" onClick={load} disabled={loading}>
          {loading ? t('analytics.loading') : t('analytics.refresh')}
        </Button>
        <label className="flex items-center gap-2">
          <input type="checkbox" className={checkboxClass} checked={auto} onChange={(e) => setAuto(e.target.checked)} />
          {t('analytics.auto', { sec: AUTO_REFRESH_SEC })}
        </label>
        {updatedAt && <span className="text-sm text-muted">{t('analytics.updatedAt', { time: updatedAt.toLocaleTimeString(numberLocale()) })}</span>}
      </Toolbar>
      <Alert>{error}</Alert>

      {kpi && (
        <>
          <div className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3">
            <Kpi title={t('analytics.kpiRequests')} value={num(kpi.requests)} note={t('analytics.kpiDone', { count: num(kpi.requests_done) })} />
            <Kpi title={t('analytics.kpiWaybills')} value={num(kpi.waybills)} />
            <Kpi title={t('analytics.kpiDistance')} value={num(kpi.distance_km) + ' ' + t('analytics.unitKm')} />
            <Kpi title={t('analytics.kpiFuelCost')} value={money(kpi.fuel_cost)} />
            <Kpi title={t('analytics.kpiContracts')} value={money(kpi.contracts_sum)} />
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <ChartCard
                title={t('analytics.chartByMonth')}
                kind="bar"
                file="заявки_по_месяцам"
                theme={theme}
                unit={t('analytics.unitPcs')}
                items={data.requests_by_month}
                colors={theme.series[0]}
              />
              <ChartCard
                title={t('analytics.chartByStatus')}
                kind="doughnut"
                file="заявки_по_статусам"
                theme={theme}
                unit={t('analytics.unitPcs')}
                items={data.requests_by_status}
                colors={data.requests_by_status.map((i) => requestStatusColor(i.label, theme))}
              />
              <ChartCard
                title={t('analytics.chartDistance', { top: TOP })}
                kind="hbar"
                file="пробег_по_автомобилям"
                theme={theme}
                unit={t('analytics.unitKm')}
                items={data.trips_by_car.slice(0, TOP).map((i) => ({ label: i.label, value: i.distance }))}
                colors={theme.series[0]}
              />
              <ChartCard
                title={t('analytics.chartFuel', { top: TOP })}
                kind="hbar"
                file="расход_на_100_км"
                theme={theme}
                unit={t('analytics.unitFuel')}
                items={data.trips_by_car
                  .filter((i) => i.fuel_per_100 !== null)
                  .map((i) => ({ label: i.label, value: i.fuel_per_100 }))
                  .sort((a, b) => b.value - a.value)
                  .slice(0, TOP)}
                colors={theme.series[1]}
              />
              <ChartCard
                title={t('analytics.chartContracts', { top: TOP })}
                kind="hbar"
                file="договоры_по_заказчикам"
                theme={theme}
                unit={t('analytics.unitRub')}
                items={data.contracts_by_customer}
                colors={theme.series[2]}
              />
              <ChartCard
                title={t('analytics.chartFleet')}
                kind="doughnut"
                file="состояние_автопарка"
                theme={theme}
                unit={t('analytics.unitPcs')}
                items={data.fleet_state}
                colors={data.fleet_state.map((i) => fleetStateColor(i.label, theme))}
              />
          </div>
        </>
      )}
    </Panel>
  )
}

function Kpi({ title, value, note }) {
  return (
    <div className="rounded-lg border border-line bg-surface-2 px-4 py-3">
      <div className="text-sm text-muted">{title}</div>
      <div className="text-2xl font-semibold tabular-nums">{value}</div>
      {note && <div className="text-xs text-muted">{note}</div>}
    </div>
  )
}
