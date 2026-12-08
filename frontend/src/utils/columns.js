import i18n from '../i18n.js'

export const ENUMS = {
  'заявки.статус': ['новая', 'в работе', 'выполнена', 'отменена'],
  'путевые_листы.статус': ['открыт', 'закрыт', 'аннулирован'],
  'путевые_листы.вид_сообщения': ['городское', 'пригородное', 'междугородное', 'международное'],
  'автомобили.состояние': ['исправен', 'в ремонте', 'неисправен', 'списан'],
  'записи_трудовой_книжки.вид_мероприятия': ['прием', 'перевод', 'увольнение'],
  'сотрудники.пол': ['М', 'Ж'],
  'категории_водительских_прав.название_категории': [
    'M', 'A', 'A1', 'B', 'B1', 'BE', 'C', 'C1', 'CE', 'C1E', 'D', 'D1', 'DE', 'D1E', 'Tm', 'Tb',
  ],
}

// примеры для пустых полей, ключ «таблица.столбец» важнее ключа «столбец»
export const PLACEHOLDERS = {
  цвет: 'Белый',
  номер_двигателя: '740.705-1234567',
  номер_гос_регистрации: 'А123ВС54',
  номер_кузова: '1234567',
  номер_шасси: 'XTC549010N1234567',
  пробег_км: '150000',
  инвентарный_номер: 'ИНВ-0001',
  'водительские_права.серия': '5412',
  'водительские_права.номер': '123456',
  название_города: 'Новосибирск',
  наименование_груза: 'Стиральные машины',
  вес_кг: '5400.50',
  номер_договора: 'Д-2026/001',
  сумма: '1500000.00',
  код_окпдтр: '11442',
  наименование_должности: 'Водитель автомобиля',
  наименование: 'ООО «Ромашка»',
  инн: '5401234567',
  огрн: '1025401234567',
  контактное_лицо: 'Иванов Иван Иванович',
  телефон: '+7 913 000-00-00',
  электронная_почта: 'name@domain.ru',
  вид_документа_основания: 'Приказ о приёме на работу (Т-1)',
  номер_документа_основания: '15-к',
  причина_увольнения: 'По собственному желанию',
  название_квалификации: 'Водитель 1 класса',
  название_марки: 'КАМАЗ',
  расстояние_км: '800',
  наименование_модели: 'КАМАЗ-54901',
  емкость_бака_л: '600',
  грузоподъемность_кг: '20000',
  средний_расход_л_100км: '31.5',
  название_подразделения: 'Отдел логистики',
  название_профессии: 'Водитель',
  'путевые_листы.номер': 'ПЛ-000001',
  вид_перевозки: 'Коммерческая перевозка грузов',
  одометр_при_выезде: '150000',
  одометр_при_возврате: '150800',
  расход_топлива_л: '252.00',
  стоимость_топлива: '16700.00',
  фамилия: 'Иванов',
  имя: 'Иван',
  отчество: 'Иванович',
  номер_дома: '12а',
  снилс: '123-456-789 01',
  общий_трудовой_стаж: '5',
  название_специализации: 'Междугородние перевозки',
  название_типа_груза: 'Бытовая техника',
  название_типа_тс: 'Бортовой',
  название_улицы: 'Красный проспект',
  'app_roles.name': 'бухгалтер',
  'app_roles.description': 'Учёт договоров и затрат на топливо',
}

export function placeholder(table, name) {
  return PLACEHOLDERS[table + '.' + name] ?? PLACEHOLDERS[name]
}

const APP_TITLES = {
  created_at: 'Дата и время',
  login: 'Логин',
  action: 'Действие',
  object: 'Объект',
  details: 'Подробности',
  name: 'Название',
  description: 'Описание',
  role_id: 'Роль',
  menu_id: 'Пункт меню',
  can_read: 'Чтение (R)',
  can_create: 'Добавление (W)',
  can_update: 'Изменение (E)',
  can_delete: 'Удаление (D)',
}

export function columnTitle(name) {
  if (name === 'id') return 'id'
  if (i18n.resolvedLanguage === 'en' && i18n.exists('columns.' + name)) return i18n.t('columns.' + name)
  if (APP_TITLES[name]) return APP_TITLES[name]
  const text = name.replace(/^id_/, '').replaceAll('_', ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

const NUMBER_TYPES = ['integer', 'bigint', 'smallint', 'numeric', 'real', 'double precision']

export function inputKind(table, col) {
  if (col.ref) return 'fk'
  if (ENUMS[table + '.' + col.name]) return 'enum'
  if (NUMBER_TYPES.includes(col.type)) return 'number'
  if (col.type === 'date') return 'date'
  if (col.type.startsWith('timestamp')) return 'datetime'
  if (col.type === 'boolean') return 'bool'
  return 'text'
}

const pad = (n) => String(n).padStart(2, '0')
const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const isoDateTime = (d) => `${isoDate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`

export function defaultValue(table, col, now = new Date()) {
  const def = col.default
  if (def) {
    if (def.startsWith('nextval(')) return ''
    if (def === 'CURRENT_DATE') return isoDate(now)
    if (def === 'now()' || def === 'CURRENT_TIMESTAMP') return isoDateTime(now)
    if (def === 'true' || def === 'false') return def === 'true'
    const str = def.match(/^'(.*)'::/)
    if (str) return str[1]
    if (/^-?\d+(\.\d+)?$/.test(def)) return def
  }
  const kind = inputKind(table, col)
  // сегодняшняя дата только в обязательных полях, иначе нарушится CHECK
  if (kind === 'date') return col.nullable ? '' : isoDate(now)
  if (kind === 'datetime') return col.nullable ? '' : isoDateTime(now)
  if (kind === 'bool') return false
  if (kind === 'enum') return ENUMS[table + '.' + col.name][0]
  return ''
}

function sortKey(row, column) {
  const label = row[column + '__label']
  const v = label !== undefined ? label : row[column]
  if (v === null || v === undefined || v === '') return null
  if (typeof v === 'number') return v
  if (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v)) return Number(v)
  return v
}

export function sortRows(rows, column, dir) {
  const sign = dir === 'desc' ? -1 : 1
  return [...rows].sort((a, b) => {
    const x = sortKey(a, column)
    const y = sortKey(b, column)
    if (x === null && y === null) return 0
    if (x === null) return 1
    if (y === null) return -1
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * sign
    return String(x).localeCompare(String(y), 'ru') * sign
  })
}

export function tableHotkey(key, tagName) {
  if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(tagName)) return null
  if (key === 'Insert') return 'create'
  if (key === 'Enter') return 'edit'
  if (key === 'Delete') return 'delete'
  return null
}

export function displayValue(row, col) {
  if (col.ref) return row[col.name + '__label'] ?? row[col.name] ?? ''
  const v = row[col.name]
  if (v === null || v === undefined) return ''
  if (v === true) return i18n.t('common.yes')
  if (v === false) return i18n.t('common.no')
  if (col.type.startsWith('timestamp') && typeof v === 'string') return v.replace('T', ' ')
  return String(v)
}
