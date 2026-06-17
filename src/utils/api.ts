import { invoke } from '@tauri-apps/api/core'

export interface UserInput {
  gender: string
  weight_kg: number
  height_cm: number
  age: number
  activity_level: number
  goal: string
}

export interface NutritionPlan {
  bmr: number
  tdee: number
  target_calories: number
  protein_grams: number
  fat_grams: number
  carbs_grams: number
}

export interface SavedPlan {
  id: number
  date: string
  gender: string
  weight_kg: number
  height_cm: number
  age: number
  activity_level: number
  goal: string
  bmr: number
  tdee: number
  target_calories: number
  protein_grams: number
  fat_grams: number
  carbs_grams: number
}

export async function registerUser(
  username: string,
  passwordHash: string
): Promise<string> {
  try {
    const result = await invoke<string>('register_user', {
      username,
      passwordHash
    })
    return result
  } catch (error) {
    throw new Error(error?.toString() || '注册失败')
  }
}

export async function loginUser(
  username: string,
  passwordHash: string
): Promise<number | null> {
  try {
    const result = await invoke<number | null>('login_user', {
      username,
      passwordHash
    })
    return result
  } catch (error) {
    throw new Error(error?.toString() || '登录失败')
  }
}

export async function saveNutritionPlan(
  userId: number,
  input: UserInput
): Promise<NutritionPlan> {
  try {
    const result = await invoke<NutritionPlan>('save_nutrition_plan', {
      userId,
      input
    })
    return result
  } catch (error) {
    throw new Error(error?.toString() || '保存营养计划失败')
  }
}

export async function getHistoryPlans(userId: number): Promise<SavedPlan[]> {
  try {
    const result = await invoke<SavedPlan[]>('get_history_plans', {
      userId
    })
    return result
  } catch (error) {
    throw new Error(error?.toString() || '获取历史记录失败')
  }
}

export async function exportNutritionReport(plan: SavedPlan): Promise<string> {
  try {
    const result = await invoke<string>('export_nutrition_report', {
      plan
    })
    return result
  } catch (error) {
    throw new Error(error?.toString() || '导出报告失败')
  }
}

export async function deletePlan(planId: number): Promise<void> {
  try {
    await invoke<void>('delete_plan', {
      planId
    })
  } catch (error) {
    throw new Error(error?.toString() || '删除计划失败')
  }
}

export const api = {
  register: registerUser,
  login: loginUser,
  savePlan: saveNutritionPlan,
  getHistory: getHistoryPlans,
  exportReport: exportNutritionReport,
  deletePlan
}

export default api
