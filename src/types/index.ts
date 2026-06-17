export interface User {
  id: number
  username: string
}

export interface UserInput {
  gender: 'male' | 'female'
  weight_kg: number
  height_cm: number
  age: number
  activity_level: number
  goal: 'cut' | 'maintain' | 'bulk'
}

export interface NutritionPlan {
  bmr: number
  tdee: number
  target_calories: number
  protein_grams: number
  fat_grams: number
  carbs_grams: number
}

export interface SavedPlan extends NutritionPlan {
  id: number
  date: string
  user_id?: number
  gender: string
  weight_kg: number
  height_cm: number
  age: number
  activity_level: number
  goal: string
}

export interface ActivityLevel {
  value: number
  label: string
  description: string
}

export const ACTIVITY_LEVELS: ActivityLevel[] = [
  { value: 1.2, label: '极少运动', description: '办公室久坐' },
  { value: 1.375, label: '轻度活动', description: '每周1-3次轻量运动' },
  { value: 1.55, label: '中度活动', description: '每周3-5次中等运动' },
  { value: 1.725, label: '重度活动', description: '每周6-7次高强度运动' },
  { value: 1.9, label: '极重度活动', description: '体力职业或专业运动训练' }
]

export interface GoalOption {
  value: 'cut' | 'maintain' | 'bulk'
  label: string
  description: string
  calorieAdjustment: number
}

export const GOAL_OPTIONS: GoalOption[] = [
  {
    value: 'cut',
    label: '健康减脂',
    description: '热量赤字',
    calorieAdjustment: -500
  },
  {
    value: 'maintain',
    label: '维持现状',
    description: '热量平衡',
    calorieAdjustment: 0
  },
  {
    value: 'bulk',
    label: '强壮增肌',
    description: '热量盈余',
    calorieAdjustment: 500
  }
]

export interface MacroDistribution {
  name: string
  grams: number
  calories: number
  percentage: number
  color: string
}

export interface ReportData {
  date: string
  gender: string
  age: number
  height_cm: number
  weight_kg: number
  activity_level: number
  activity_label: string
  goal: string
  goal_label: string
  bmr: number
  tdee: number
  target_calories: number
  protein_grams: number
  fat_grams: number
  carbs_grams: number
  water_ml: number
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error'

export interface AppState {
  user: User | null
  isAuthenticated: boolean
  loadingState: LoadingState
  errorMessage: string | null
}
