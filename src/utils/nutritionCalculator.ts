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

export function calculateBMR(input: UserInput): number {
  let bmr = 10.0 * input.weight_kg + 6.25 * input.height_cm - 5.0 * input.age

  if (input.gender === 'male') {
    bmr += 5.0
  } else {
    bmr -= 161.0
  }

  return Math.round(bmr)
}

export function calculateTDEE(bmr: number, activityLevel: number): number {
  return Math.round(bmr * activityLevel)
}

export function calculateTargetCalories(tdee: number, goal: string): number {
  let targetCalories: number

  switch (goal) {
    case 'cut':
      targetCalories = tdee - 500.0
      break
    case 'bulk':
      targetCalories = tdee + 500.0
      break
    default:
      targetCalories = tdee
  }

  return Math.round(targetCalories)
}

export function calculateProtein(weightKg: number, proteinRatio: number = 2.2): number {
  return Math.round(weightKg * proteinRatio)
}

export function calculateFat(weightKg: number, fatRatio: number = 1.0): number {
  return Math.round(weightKg * fatRatio)
}

export function calculateCarbs(
  targetCalories: number,
  proteinGrams: number,
  fatGrams: number
): number {
  const proteinCalories = proteinGrams * 4.0
  const fatCalories = fatGrams * 9.0

  let carbsCalories = targetCalories - proteinCalories - fatCalories

  if (carbsCalories < 0) {
    carbsCalories = 0
  }

  return Math.round(carbsCalories / 4.0)
}

export function calculateMacros(input: UserInput): NutritionPlan {
  const bmr = calculateBMR(input)
  const tdee = calculateTDEE(bmr, input.activity_level)
  const targetCalories = calculateTargetCalories(tdee, input.goal)

  const proteinGrams = calculateProtein(input.weight_kg)
  const fatGrams = calculateFat(input.weight_kg)
  const carbsGrams = calculateCarbs(targetCalories, proteinGrams, fatGrams)

  return {
    bmr,
    tdee,
    target_calories: targetCalories,
    protein_grams: proteinGrams,
    fat_grams: fatGrams,
    carbs_grams: carbsGrams
  }
}

export function calculateWaterIntake(weightKg: number): number {
  return Math.round(weightKg * 35.0)
}

export function calculateBMI(heightCm: number, weightKg: number): number {
  const heightM = heightCm / 100.0
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10
}

export function getBMICategory(bmi: number): string {
  if (bmi < 18.5) {
    return '偏瘦'
  } else if (bmi < 24) {
    return '正常'
  } else if (bmi < 28) {
    return '偏胖'
  } else {
    return '肥胖'
  }
}

export function calculateDailyWaterTarget(weightKg: number, activityLevel: number): number {
  const baseWater = weightKg * 35.0

  let activityBonus = 0
  if (activityLevel >= 1.55) {
    activityBonus = 500
  } else if (activityLevel >= 1.375) {
    activityBonus = 300
  }

  return Math.round(baseWater + activityBonus)
}

export function calculateMealCalories(
  targetCalories: number,
  mealsPerDay: number,
  distribution: 'even' | 'front' | 'back' = 'even'
): number[] {
  const meals: number[] = []
  const baseCalories = Math.floor(targetCalories / mealsPerDay)
  let remainder = targetCalories - baseCalories * mealsPerDay

  for (let i = 0; i < mealsPerDay; i++) {
    let mealCalories = baseCalories

    if (distribution === 'front' && i < Math.ceil(mealsPerDay / 2)) {
      mealCalories += 1
    } else if (distribution === 'back' && i >= Math.floor(mealsPerDay / 2)) {
      mealCalories += 1
    } else if (distribution === 'even' && remainder > 0) {
      mealCalories += 1
      remainder--
    }

    meals.push(mealCalories)
  }

  return meals
}

export function convertWeight(weight: number, from: 'kg' | 'lbs', to: 'kg' | 'lbs'): number {
  if (from === to) return weight

  if (from === 'kg' && to === 'lbs') {
    return Math.round(weight * 2.20462 * 10) / 10
  }

  return Math.round(weight * 0.453592 * 10) / 10
}

export function convertHeight(height: number, from: 'cm' | 'inch', to: 'cm' | 'inch'): number {
  if (from === to) return height

  if (from === 'cm' && to === 'inch') {
    return Math.round(height / 2.54 * 10) / 10
  }

  return Math.round(height * 2.54 * 10) / 10
}
