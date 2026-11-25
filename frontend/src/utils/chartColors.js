const SERIES = {
  light: ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#6250d6', '#e34948'],
  dark: ['#3987e5', '#d95926', '#199e70', '#c98500', '#d55181', '#0ca30c', '#9085e9', '#e66767'],
}

const STATUS = { good: '#0ca30c', warning: '#fab219', critical: '#d03b3b' }

const REQUEST_STATUS_SLOT = { новая: 0, 'в работе': 1, выполнена: 2, отменена: 3 }
const FLEET_STATE_COLOR = { исправен: STATUS.good, 'в ремонте': STATUS.warning, неисправен: STATUS.critical }

export function chartTheme(theme) {
  const dark = theme === 'dark'
  return {
    series: dark ? SERIES.dark : SERIES.light,
    surface: dark ? '#1e222a' : '#ffffff',
    text: dark ? '#e4e7ec' : '#1d2330',
    muted: dark ? '#9aa3b2' : '#5f6878',
    grid: dark ? '#2c313b' : '#eceef1',
  }
}

export function requestStatusColor(status, colors) {
  return colors.series[REQUEST_STATUS_SLOT[status] ?? 4]
}

export function fleetStateColor(state, colors) {
  return FLEET_STATE_COLOR[state] ?? colors.series[6]
}
