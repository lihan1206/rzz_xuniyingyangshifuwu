const STORAGE_PREFIX = 'nutrition_app_'

export function setItem<T>(key: string, value: T): void {
  try {
    const serializedValue = JSON.stringify(value)
    localStorage.setItem(STORAGE_PREFIX + key, serializedValue)
  } catch (error) {
    console.error('Failed to save to localStorage:', error)
  }
}

export function getItem<T>(key: string, defaultValue?: T): T | undefined {
  try {
    const item = localStorage.getItem(STORAGE_PREFIX + key)
    if (item === null) {
      return defaultValue
    }
    return JSON.parse(item) as T
  } catch (error) {
    console.error('Failed to read from localStorage:', error)
    return defaultValue
  }
}

export function removeItem(key: string): void {
  try {
    localStorage.removeItem(STORAGE_PREFIX + key)
  } catch (error) {
    console.error('Failed to remove from localStorage:', error)
  }
}

export function clear(): void {
  try {
    const keys = Object.keys(localStorage)
    keys.forEach(key => {
      if (key.startsWith(STORAGE_PREFIX)) {
        localStorage.removeItem(key)
      }
    })
  } catch (error) {
    console.error('Failed to clear localStorage:', error)
  }
}

export function hasKey(key: string): boolean {
  return localStorage.getItem(STORAGE_PREFIX + key) !== null
}

export function getAllKeys(): string[] {
  const keys: string[] = []
  const items = Object.keys(localStorage)

  items.forEach(item => {
    if (item.startsWith(STORAGE_PREFIX)) {
      keys.push(item.replace(STORAGE_PREFIX, ''))
    }
  })

  return keys
}

export const storage = {
  set: setItem,
  get: getItem,
  remove: removeItem,
  clear,
  has: hasKey,
  keys: getAllKeys
}

export default storage
