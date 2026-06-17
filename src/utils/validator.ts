export interface FormData {
  age: number
  height: number
  weight: number
  activity_level: number
}

export interface ValidationResult {
  valid: boolean
  errors: string[]
}

export function validateForm(data: FormData): ValidationResult {
  const errors: string[] = []

  if (!data.age || data.age < 1 || data.age > 120) {
    errors.push('年龄需要在1-120岁之间')
  }

  if (!data.height || data.height < 50 || data.height > 250) {
    errors.push('身高需要在50-250cm之间')
  }

  if (!data.weight || data.weight < 10 || data.weight > 300) {
    errors.push('体重需要在10-300kg之间')
  }

  const validActivityLevels = [1.2, 1.375, 1.55, 1.725, 1.9]
  if (!data.activity_level || !validActivityLevels.includes(data.activity_level)) {
    errors.push('请选择有效的活动水平')
  }

  return {
    valid: errors.length === 0,
    errors
  }
}

export function validateUsername(username: string): ValidationResult {
  const errors: string[] = []

  if (!username || username.length < 3) {
    errors.push('用户名需要至少3个字符')
  }

  if (username.length > 20) {
    errors.push('用户名不能超过20个字符')
  }

  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    errors.push('用户名只能包含字母、数字和下划线')
  }

  return {
    valid: errors.length === 0,
    errors
  }
}

export function validatePassword(password: string): ValidationResult {
  const errors: string[] = []

  if (!password || password.length < 6) {
    errors.push('密码需要至少6个字符')
  }

  if (password.length > 50) {
    errors.push('密码不能超过50个字符')
  }

  return {
    valid: errors.length === 0,
    errors
  }
}

export function validateHeight(height: number, unit: 'cm' | 'inch' = 'cm'): ValidationResult {
  const errors: string[] = []

  if (unit === 'cm') {
    if (height < 50 || height > 250) {
      errors.push('身高需要在50-250cm之间')
    }
  } else {
    if (height < 20 || height > 100) {
      errors.push('身高需要在20-100英寸之间')
    }
  }

  return {
    valid: errors.length === 0,
    errors
  }
}

export function validateWeight(weight: number, unit: 'kg' | 'lbs' = 'kg'): ValidationResult {
  const errors: string[] = []

  if (unit === 'kg') {
    if (weight < 10 || weight > 300) {
      errors.push('体重需要在10-300kg之间')
    }
  } else {
    if (weight < 22 || weight > 660) {
      errors.push('体重需要在22-660磅之间')
    }
  }

  return {
    valid: errors.length === 0,
    errors
  }
}

export function validateAge(age: number): ValidationResult {
  const errors: string[] = []

  if (!Number.isInteger(age)) {
    errors.push('年龄需要是整数')
  }

  if (age < 1 || age > 120) {
    errors.push('年龄需要在1-120岁之间')
  }

  return {
    valid: errors.length === 0,
    errors
  }
}

export function validateActivityLevel(level: number): ValidationResult {
  const errors: string[] = []

  const validLevels = [1.2, 1.375, 1.55, 1.725, 1.9]

  if (!validLevels.includes(level)) {
    errors.push('活动水平系数必须是1.2、1.375、1.55、1.725或1.9之一')
  }

  return {
    valid: errors.length === 0,
    errors
  }
}

export function validateGoal(goal: string): ValidationResult {
  const errors: string[] = []

  const validGoals = ['cut', 'maintain', 'bulk']

  if (!validGoals.includes(goal)) {
    errors.push('健康目标必须是减脂、维持或增肌之一')
  }

  return {
    valid: errors.length === 0,
    errors
  }
}
