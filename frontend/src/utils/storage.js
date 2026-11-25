// localStorage может быть недоступен в приватном режиме
export const storage = {
  get(key) {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value)
    } catch {
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key)
    } catch {
    }
  },
  getJSON(key, fallback) {
    try {
      return JSON.parse(this.get(key)) ?? fallback
    } catch {
      return fallback
    }
  },
  setJSON(key, value) {
    this.set(key, JSON.stringify(value))
  },
}
