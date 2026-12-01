import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js'
import { Bar, Doughnut } from 'react-chartjs-2'
import { numberLocale } from '../../i18n.js'
import { downloadCSV, toCSV, today } from '../../utils/csv.js'
import Button from '../ui/Button.jsx'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend)

const fmt = (v) => Number(v).toLocaleString(numberLocale())

const compact = (v) => Number(v).toLocaleString(numberLocale(), { notation: 'compact', maximumFractionDigits: 1 })

const MAX_LABEL = 22
const short = (s) => (String(s).length > MAX_LABEL ? String(s).slice(0, MAX_LABEL - 1) + '…' : s)

export default function ChartCard({ title, kind, items, colors, theme, unit = '', file }) {
  const { t } = useTranslation()
  const chartRef = useRef(null)
  const [asTable, setAsTable] = useState(false)

  const isDoughnut = kind === 'doughnut'
  const data = {
    labels: items.map((i) => i.label),
    datasets: [
      {
        label: title,
        data: items.map((i) => i.value),
        backgroundColor: colors,
        borderColor: isDoughnut ? theme.surface : undefined,
        borderWidth: isDoughnut ? 2 : 0,
        borderRadius: isDoughnut ? 0 : 4,
        maxBarThickness: 36,
      },
    ],
  }

  const valueTick = (v) => compact(v)
  // обычная функция, Chart.js передает шкалу через this
  const categoryTick = function (value) {
    return short(this.getLabelForValue(value))
  }
  const tooltip = { callbacks: { label: (ctx) => ` ${fmt(ctx.raw)} ${unit}` } }
  const options = isDoughnut
    ? {
        maintainAspectRatio: false,
        locale: numberLocale(),
        cutout: '60%',
        plugins: {
          tooltip,
          legend: {
            position: 'right',
            labels: {
              color: theme.text,
              generateLabels: (chart) =>
                ChartJS.overrides.doughnut.plugins.legend.labels
                  .generateLabels(chart)
                  .map((l, i) => ({ ...l, text: `${l.text} — ${fmt(items[i].value)}`, fontColor: theme.text })),
            },
          },
        },
      }
    : {
        maintainAspectRatio: false,
        locale: numberLocale(),
        indexAxis: kind === 'hbar' ? 'y' : 'x',
        plugins: { tooltip, legend: { display: false } },
        scales: {
          x: { ticks: { color: theme.muted, callback: kind === 'hbar' ? valueTick : categoryTick, maxRotation: kind === 'hbar' ? 0 : 50 }, grid: { color: kind === 'hbar' ? theme.grid : 'transparent' } },
          y: { ticks: { color: theme.muted, callback: kind === 'hbar' ? categoryTick : valueTick }, grid: { color: kind === 'hbar' ? 'transparent' : theme.grid }, beginAtZero: true },
        },
      }

  function exportPNG() {
    const chart = chartRef.current
    if (!chart) return
    const src = chart.canvas
    const canvas = document.createElement('canvas')
    canvas.width = src.width
    canvas.height = src.height
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = theme.surface
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(src, 0, 0)
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = `${file}_${today()}.png`
    a.click()
  }

  function exportCSV() {
    downloadCSV(`${file}_${today()}.csv`, toCSV([t('chart.metric'), unit ? t('chart.valueUnit', { unit }) : t('chart.value')], items.map((i) => [i.label, i.value])))
  }

  const empty = items.length === 0
  return (
    <div className="min-w-0 rounded-lg border border-line p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="font-semibold">{title}</h3>
        <div className="flex gap-1">
          <Button size="sm" onClick={() => setAsTable(!asTable)} disabled={empty}>
            {asTable ? t('chart.chart') : t('chart.table')}
          </Button>
          <Button size="sm" onClick={exportPNG} disabled={empty || asTable} title={t('chart.pngHint')}>
            PNG
          </Button>
          <Button size="sm" onClick={exportCSV} disabled={empty}>
            CSV
          </Button>
        </div>
      </div>
      <div className="relative h-64 overflow-auto">
        {empty && <div className="grid h-full place-items-center text-muted">{t('chart.empty')}</div>}
        {!empty && asTable && (
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className="sticky top-0 border-b border-line bg-surface-2 px-2 py-1.5 text-left">{t('chart.metric')}</th>
                <th className="sticky top-0 border-b border-line bg-surface-2 px-2 py-1.5 text-right">
                  {unit ? t('chart.valueUnit', { unit }) : t('chart.value')}
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.label}>
                  <td className="border-b border-line px-2 py-1">{i.label}</td>
                  <td className="border-b border-line px-2 py-1 text-right tabular-nums">{fmt(i.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!empty && !asTable &&
          (isDoughnut ? <Doughnut ref={chartRef} data={data} options={options} /> : <Bar ref={chartRef} data={data} options={options} />)}
      </div>
    </div>
  )
}
