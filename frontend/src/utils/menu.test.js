import { describe, expect, test } from 'vitest'
import { findMenuItem, pathForItem } from './menu.js'

describe('pathForItem', () => {
  test('таблица', () => expect(pathForItem({ module: 'refs', action: 'города' })).toBe('/tables/' + encodeURIComponent('города')))
  test('документ', () => expect(pathForItem({ module: 'docs', action: 'waybill' })).toBe('/documents/waybill'))
  test('настройка', () => expect(pathForItem({ module: 'misc', action: 'settings' })).toBe('/settings'))
  test('выход — не страница', () => expect(pathForItem({ module: 'misc', action: 'logout' })).toBe(null))
  test('о программе — не страница', () => expect(pathForItem({ module: 'help', action: 'about' })).toBe(null))
})

describe('findMenuItem', () => {
  const menu = [
    { id: 1, title: 'Справочники', children: [{ id: 101, title: 'Города', module: 'refs', action: 'города' }] },
    { id: 5, title: 'Документы', children: [{ id: 501, title: 'Путевой лист', module: 'docs', action: 'waybill' }] },
  ]
  test('находит подпункт', () => expect(findMenuItem(menu, 'waybill').title).toBe('Путевой лист'))
  test('нет пункта → null', () => expect(findMenuItem(menu, 'договоры')).toBe(null))
})
