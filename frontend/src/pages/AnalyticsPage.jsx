import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getAnalytics } from '../api/analytics.js'
import ChartCard from '../components/charts/ChartCard.jsx'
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
    <section className="window view">
      <div className="window-title">{t('analytics.title')}</div>
      <div className="window-body">
        <div className="toolbar filters">
          <label>
            {t('analytics.from')}
            <input type="date" value={period.from} onChange={(e) => setPeriod({ ...period, from: e.target.value })} />
          </label>
          <label>
            {t('analytics.to')}
            <input type="date" value={period.to} onChange={(e) => setPeriod({ ...period, to: e.target.value })} />
          </label>
          {PRESETS.map(([title, make]) => (
            <button key={title} onClick={() => setPeriod(make())}>
              {t(title)}
            </button>
          ))}
          <button className="primary" onClick={load} disabled={loading}>
            {loading ? t('analytics.loading') : t('analytics.refresh')}
          </button>
          <label className="inline">
            <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} />
            {t('analytics.auto', { sec: AUTO_REFRESH_SEC })}
          </label>
          {updatedAt && <span className="muted">{t('analytics.updatedAt', { time: updatedAt.toLocaleTimeString(numberLocale()) })}</span>}
        </div>
        {error && <div className="error">{error}</div>}

        {kpi && (
          <>
            <div className="kpi-row">
              <Kpi title={t('analytics.kpiRequests')} value={num(kpi.requests)} note={t('analytics.kpiDone', { count: num(kpi.requests_done) })} />
              <Kpi title={t('analytics.kpiWaybills')} value={num(kpi.waybills)} />
              <Kpi title={t('analytics.kpiDistance')} value={num(kpi.distance_km) + ' ' + t('analytics.unitKm')} />
              <Kpi title={t('analytics.kpiFuelCost')} value={money(kpi.fuel_cost)} />
              <Kpi title={t('analytics.kpiContracts')} value={money(kpi.contracts_sum)} />
            </div>

            <div className="chart-grid">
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
      </div>
    </section>
  )
}

function Kpi({ title, value, note }) {
  return (
    <div className="kpi">
      <div className="kpi-title">{title}</div>
      <div className="kpi-value">{value}</div>
      {note && <div className="kpi-note">{note}</div>}
    </div>
  )
}
