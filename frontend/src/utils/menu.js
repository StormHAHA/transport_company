const PAGE_BY_ACTION = {
  settings: '/settings',
  password: '/password',
  manual: '/manual',
  dashboard: '/analytics',
  app_users: '/users',
}

const TABLE_MODULES = ['refs', 'data', 'admin']

export function pathForItem(item) {
  if (TABLE_MODULES.includes(item.module)) return '/tables/' + encodeURIComponent(item.action)
  if (item.module === 'docs') return '/documents/' + encodeURIComponent(item.action)
  return PAGE_BY_ACTION[item.action] ?? null
}

export function findMenuItem(menu, action) {
  for (const group of menu) {
    const item = (group.children || []).find((c) => c.action === action)
    if (item) return item
  }
  return null
}
