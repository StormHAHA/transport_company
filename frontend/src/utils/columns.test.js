import { beforeAll, describe, expect, test } from 'vitest'
import i18n from '../i18n.js'
import { columnTitle, defaultValue, inputKind, sortRows, tableHotkey } from './columns.js'
import { toCSV } from './csv.js'

beforeAll(() => i18n.changeLanguage('ru'))

describe('columnTitle', () => {
  test('внешний ключ без id_', () => expect(columnTitle('id_город')).toBe('Город'))
  test('подчёркивания → пробелы', () => expect(columnTitle('дата_и_время_выезда')).toBe('Дата и время выезда'))
  test('id остаётся', () => expect(columnTitle('id')).toBe('id'))
})

describe('defaultValue', () => {
  const now = new Date(2026, 10, 19, 9, 5)
  test('строковая константа', () =>
    expect(defaultValue('заявки', { name: 'статус', type: 'character varying', default: "'новая'::character varying" }, now)).toBe('новая'))
  test('CURRENT_DATE → сегодня', () =>
    expect(defaultValue('заявки', { name: 'дата_заявки', type: 'date', default: 'CURRENT_DATE' }, now)).toBe('2026-11-19'))
  test('false', () =>
    expect(defaultValue('путевые_листы', { name: 'отметка_техосмотра', type: 'boolean', default: 'false' }, now)).toBe(false))
  test('число', () => expect(defaultValue('автомобили', { name: 'пробег_км', type: 'integer', default: '0' }, now)).toBe('0'))
  test('перечисление без default → первый вариант', () =>
    expect(defaultValue('сотрудники', { name: 'пол', type: 'character', default: null }, now)).toBe('М'))
  test('дата без default → сегодня', () =>
    expect(defaultValue('договоры', { name: 'дата_заключения', type: 'date', default: null }, now)).toBe('2026-11-19'))
  test('дата-время без default → сейчас', () =>
    expect(defaultValue('путевые_листы', { name: 'дата_и_время_выезда', type: 'timestamp without time zone', default: null }, now)).toBe('2026-11-19T09:05'))
  test('необязательная дата-время без default → пусто (время возврата)', () =>
    expect(defaultValue('путевые_листы', { name: 'дата_и_время_возврата', type: 'timestamp without time zone', nullable: true, default: null }, now)).toBe(''))
  test('необязательная дата без default → пусто (дата окончания договора)', () =>
    expect(defaultValue('договоры', { name: 'дата_окончания', type: 'date', nullable: true, default: null }, now)).toBe(''))
  test('nextval → пусто', () =>
    expect(defaultValue('x', { name: 'id', type: 'integer', default: "nextval('x_id_seq'::regclass)" }, now)).toBe(''))
})

describe('inputKind', () => {
  test('fk', () => expect(inputKind('сотрудники', { name: 'id_город', type: 'integer', ref: 'города' })).toBe('fk'))
  test('enum', () => expect(inputKind('заявки', { name: 'статус', type: 'character varying' })).toBe('enum'))
  test('number', () => expect(inputKind('договоры', { name: 'сумма', type: 'numeric' })).toBe('number'))
  test('datetime', () => expect(inputKind('x', { name: 'a', type: 'timestamp without time zone' })).toBe('datetime'))
  test('bool', () => expect(inputKind('x', { name: 'a', type: 'boolean' })).toBe('bool'))
  test('text', () => expect(inputKind('x', { name: 'a', type: 'character varying' })).toBe('text'))
})

describe('sortRows', () => {
  const rows = [{ n: 2 }, { n: 10 }, { n: null }, { n: 1 }]
  test('числа по возрастанию, null в конце', () => expect(sortRows(rows, 'n', 'asc').map((r) => r.n)).toEqual([1, 2, 10, null]))
  test('по убыванию, null в конце', () => expect(sortRows(rows, 'n', 'desc').map((r) => r.n)).toEqual([10, 2, 1, null]))
  test('вход не изменяется', () => {
    sortRows(rows, 'n', 'asc')
    expect(rows[0].n).toBe(2)
  })
  test('внешний ключ — по подписи', () => {
    const r = [
      { id_город: 1, id_город__label: 'Омск' },
      { id_город: 2, id_город__label: 'Барнаул' },
    ]
    expect(sortRows(r, 'id_город', 'asc')[0].id_город__label).toBe('Барнаул')
  })
  test('числа-строки (numeric) как числа', () =>
    expect(sortRows([{ s: '100.00' }, { s: '20.50' }], 's', 'asc').map((r) => r.s)).toEqual(['20.50', '100.00']))
})

describe('tableHotkey', () => {
  test('Insert вне полей ввода → добавить', () => expect(tableHotkey('Insert', 'BODY')).toBe('create'))
  test('Enter на строке таблицы → изменить', () => expect(tableHotkey('Enter', 'BODY')).toBe('edit'))
  test('Delete → удалить', () => expect(tableHotkey('Delete', 'TD')).toBe('delete'))
  test('Enter на кнопке не перехватывается', () => expect(tableHotkey('Enter', 'BUTTON')).toBe(null))
  test('Enter на ссылке не перехватывается', () => expect(tableHotkey('Enter', 'A')).toBe(null))
  test('Delete в поле ввода не перехватывается', () => expect(tableHotkey('Delete', 'INPUT')).toBe(null))
  test('прочие клавиши', () => expect(tableHotkey('a', 'BODY')).toBe(null))
})

describe('toCSV', () => {
  test('разделитель ; и экранирование', () =>
    expect(toCSV(['a', 'b'], [['x;y', 'q"q']])).toBe('a;b\r\n"x;y";"q""q"'))
  test('null → пусто', () => expect(toCSV(['a'], [[null]])).toBe('a\r\n'))
})
