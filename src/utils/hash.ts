export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

export function validatePasswordStrength(password: string): {
  valid: boolean
  errors: string[]
  strength: 'weak' | 'medium' | 'strong'
} {
  const errors: string[] = []

  if (password.length < 6) {
    errors.push('密码长度至少6个字符')
  }

  if (password.length > 50) {
    errors.push('密码长度不能超过50个字符')
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('密码需要包含至少一个大写字母')
  }

  if (!/[a-z]/.test(password)) {
    errors.push('密码需要包含至少一个小写字母')
  }

  if (!/[0-9]/.test(password)) {
    errors.push('密码需要包含至少一个数字')
  }

  let strength: 'weak' | 'medium' | 'strong' = 'weak'
  if (password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /[0-9]/.test(password)) {
    strength = 'strong'
  } else if (password.length >= 6) {
    strength = 'medium'
  }

  return {
    valid: errors.length === 0,
    errors,
    strength
  }
}

export function generateRandomPassword(length: number = 12): string {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*'
  let password = ''

  const randomValues = new Uint32Array(length)
  window.crypto.getRandomValues(randomValues)

  for (let i = 0; i < length; i++) {
    password += charset[randomValues[i] % charset.length]
  }

  return password
}

export const hashUtils = {
  hash: hashPassword,
  validateStrength: validatePasswordStrength,
  generate: generateRandomPassword
}

export default hashUtils
