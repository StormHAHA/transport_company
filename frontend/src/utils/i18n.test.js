import { describe, expect, it } from 'vitest'
import i18n from '../i18n.js'
import en from '../locales/en.json'
import ru from '../locales/ru.json'
import { columnTitle, displayValue } from './columns.js'

function keys(obj, prefix = '') {
  return Object.entries(obj).flatMap(([k, v]) =>
    typeof v === 'object' ? keys(v, prefix + k + '.') : [prefix + k.replace(/_(zero|one|two|few|many|other)$/, '')],
  )
}

describe('словари переводов', () => {
  it('в ru.json и en.json одинаковые ключи (кроме словаря столбцов, он только в en)', () => {
    const ruKeys = new Set(keys(ru))
    const enKeys = new Set(keys(en).filter((k) => !k.startsWith('columns.')))
    expect([...enKeys].filter((k) => !ruKeys.has(k))).toEqual([])
    expect([...ruKeys].filter((k) => !enKeys.has(k))).toEqual([])
  })

  it('русские формы множественного числа', async () => {
    await i18n.changeLanguage('ru')
    expect(i18n.t('table.count', { count: 1 })).toBe('1 запись')
    expect(i18n.t('table.count', { count: 3 })).toBe('3 записи')
    expect(i18n.t('table.count', { count: 73 })).toBe('73 записи')
    expect(i18n.t('table.count', { count: 385 })).toBe('385 записей')
  })

  it('английский интерфейс: подписи столбцов и да/нет', async () => {
    await i18n.changeLanguage('en')
    expect(columnTitle('дата_заявки')).toBe('Request date')
    expect(columnTitle('id_город')).toBe('City')
    expect(i18n.t('table.count', { count: 1 })).toBe('1 record')
    expect(displayValue({ x: true }, { name: 'x', type: 'boolean' })).toBe('yes')
    await i18n.changeLanguage('ru')
    expect(columnTitle('дата_заявки')).toBe('Дата заявки')
  })
})
