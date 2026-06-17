<template>
  <div class="plan-form glass-panel">
    <h2 class="panel-title">生理指标与健康评估</h2>
    <form @submit.prevent="handleSubmit" class="assessment-form">
      <div class="form-row">
        <div class="form-group flex-1">
          <label>性别</label>
          <div class="gender-selector">
            <label class="gender-option" :class="{ active: model.gender === 'male' }">
              <input type="radio" value="male" v-model="model.gender" class="hidden-radio" />
              男
            </label>
            <label class="gender-option" :class="{ active: model.gender === 'female' }">
              <input type="radio" value="female" v-model="model.gender" class="hidden-radio" />
              女
            </label>
          </div>
        </div>

        <div class="form-group flex-1">
          <label for="age">年龄 (岁)</label>
          <input
            type="number"
            id="age"
            v-model.number="model.age"
            min="1"
            max="120"
            required
            placeholder="请输入年龄"
          />
        </div>
      </div>

      <div class="form-row">
        <div class="form-group flex-1">
          <label for="height">身高 (cm)</label>
          <input
            type="number"
            id="height"
            v-model.number="model.height_cm"
            min="50"
            max="250"
            step="0.1"
            required
            placeholder="请输入身高"
          />
        </div>

        <div class="form-group flex-1">
          <label for="weight">体重 (kg)</label>
          <input
            type="number"
            id="weight"
            v-model.number="model.weight_kg"
            min="10"
            max="300"
            step="0.1"
            required
            placeholder="请输入体重"
          />
        </div>
      </div>

      <div class="form-group">
        <label for="activity">日常活动水平</label>
        <select id="activity" v-model.number="model.activity_level">
          <option :value="1.2">极少运动（办公室久坐）</option>
          <option :value="1.375">轻度活动（每周1-3次轻量运动）</option>
          <option :value="1.55">中度活动（每周3-5次中等运动）</option>
          <option :value="1.725">重度活动（每周6-7次高强度运动）</option>
          <option :value="1.9">极重度活动（体力职业/专业运动训练）</option>
        </select>
      </div>

      <div class="form-group">
        <label for="goal">健康预设目标</label>
        <select id="goal" v-model="model.goal">
          <option value="cut">健康减脂 (热量赤字)</option>
          <option value="maintain">维持现状 (热量平衡)</option>
          <option value="bulk">强壮增肌 (热量盈余)</option>
        </select>
      </div>

      <div class="form-group">
        <label for="meals">每日用餐次数</label>
        <select id="meals" v-model.number="model.meals_per_day">
          <option :value="3">3餐（早中晚）</option>
          <option :value="4">4餐（加餐）</option>
          <option :value="5">5餐（少量多餐）</option>
          <option :value="6">6餐（健身人群）</option>
        </select>
      </div>

      <div class="form-group">
        <label for="weight-unit">体重记录单位</label>
        <div class="unit-selector">
          <label class="unit-option" :class="{ active: model.weight_unit === 'kg' }">
            <input type="radio" value="kg" v-model="model.weight_unit" class="hidden-radio" />
            公斤 (kg)
          </label>
          <label class="unit-option" :class="{ active: model.weight_unit === 'lbs' }">
            <input type="radio" value="lbs" v-model="model.weight_unit" class="hidden-radio" />
            磅 (lbs)
          </label>
        </div>
      </div>

      <div v-if="showAdvanced" class="advanced-options">
        <div class="form-row">
          <div class="form-group flex-1">
            <label for="protein-ratio">蛋白质系数 (g/kg)</label>
            <input
              type="number"
              id="protein-ratio"
              v-model.number="model.protein_ratio"
              min="1.0"
              max="3.0"
              step="0.1"
            />
          </div>
          <div class="form-group flex-1">
            <label for="fat-ratio">脂肪系数 (g/kg)</label>
            <input
              type="number"
              id="fat-ratio"
              v-model.number="model.fat_ratio"
              min="0.5"
              max="2.0"
              step="0.1"
            />
          </div>
        </div>

        <div class="form-group">
          <label for="calorie-adjustment">热量调整值 (kcal)</label>
          <input
            type="number"
            id="calorie-adjustment"
            v-model.number="model.calorie_adjustment"
            min="-1000"
            max="1000"
            step="50"
          />
        </div>
      </div>

      <button type="button" class="toggle-advanced-btn" @click="showAdvanced = !showAdvanced">
        {{ showAdvanced ? '收起高级选项' : '展开高级选项' }}
      </button>

      <button type="submit" class="submit-btn" :disabled="loading">
        <span v-if="loading" class="spinner"></span>
        <span v-else>生成专属营养方案</span>
      </button>
    </form>

    <div v-if="errorMessage" class="error-banner">
      {{ errorMessage }}
    </div>

    <div v-if="successMessage" class="success-banner">
      {{ successMessage }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { validateForm, type FormData } from '../utils/validator'

interface PlanFormModel {
  gender: 'male' | 'female'
  age: number
  height_cm: number
  weight_kg: number
  activity_level: number
  goal: string
  meals_per_day: number
  weight_unit: 'kg' | 'lbs'
  protein_ratio: number
  fat_ratio: number
  calorie_adjustment: number
}

interface PlanResult {
  bmr: number
  tdee: number
  target_calories: number
  protein_grams: number
  fat_grams: number
  carbs_grams: number
}

const props = defineProps<{
  loading?: boolean
  initialData?: Partial<PlanFormModel>
}>()

const emit = defineEmits<{
  submit: [data: PlanFormModel]
  validate: [data: FormData]
}>()

const model = reactive<PlanFormModel>({
  gender: 'male',
  age: 25,
  height_cm: 175,
  weight_kg: 70,
  activity_level: 1.375,
  goal: 'maintain',
  meals_per_day: 3,
  weight_unit: 'kg',
  protein_ratio: 2.2,
  fat_ratio: 1.0,
  calorie_adjustment: 0
})

const showAdvanced = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

watch(() => props.initialData, (newData) => {
  if (newData) {
    Object.assign(model, newData)
  }
}, { immediate: true })

function handleSubmit() {
  errorMessage.value = ''
  successMessage.value = ''

  const validationResult = validateForm({
    age: model.age,
    height: model.height_cm,
    weight: model.weight_kg,
    activity_level: model.activity_level
  })

  if (!validationResult.valid) {
    errorMessage.value = validationResult.errors.join(', ')
    return
  }

  let weightKg = model.weight_kg
  if (model.weight_unit === 'lbs') {
    weightKg = model.weight_kg * 0.453592
  }

  emit('validate', {
    age: model.age,
    height: model.height_cm,
    weight: weightKg,
    activity_level: model.activity_level
  })

  emit('submit', { ...model })
}

function resetForm() {
  model.gender = 'male'
  model.age = 25
  model.height_cm = 175
  model.weight_kg = 70
  model.activity_level = 1.375
  model.goal = 'maintain'
  model.meals_per_day = 3
  model.weight_unit = 'kg'
  model.protein_ratio = 2.2
  model.fat_ratio = 1.0
  model.calorie_adjustment = 0
  errorMessage.value = ''
  successMessage.value = ''
}

function loadFromResult(result: PlanResult) {
  model.protein_ratio = result.protein_grams / model.weight_kg
  model.fat_ratio = result.fat_grams / model.weight_kg
}

defineExpose({
  resetForm,
  loadFromResult
})
</script>

<style scoped>
.plan-form {
  padding: 24px;
}

.panel-title {
  font-size: 18px;
  font-weight: 600;
  color: #f1f5f9;
  margin-top: 0;
  margin-bottom: 20px;
  border-left: 4px solid #10b981;
  padding-left: 10px;
}

.assessment-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-row {
  display: flex;
  gap: 16px;
}

.flex-1 {
  flex: 1;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 13px;
  color: #94a3b8;
}

.form-group input,
.form-group select {
  background: rgba(15, 23, 42, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  padding: 10px;
  color: #f1f5f9;
  font-size: 14px;
  outline: none;
  transition: all 0.3s ease;
}

.form-group input:focus,
.form-group select:focus {
  border-color: #10b981;
  box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.15);
}

.gender-selector,
.unit-selector {
  display: flex;
  gap: 12px;
}

.gender-option,
.unit-option {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 10px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  color: #94a3b8;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.gender-option.active,
.unit-option.active {
  border-color: #10b981;
  color: #10b981;
  background: rgba(16, 185, 129, 0.05);
}

.hidden-radio {
  display: none;
}

.advanced-options {
  background: rgba(15, 23, 42, 0.3);
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.toggle-advanced-btn {
  background: transparent;
  border: 1px dashed rgba(255, 255, 255, 0.2);
  color: #94a3b8;
  padding: 8px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.3s ease;
}

.toggle-advanced-btn:hover {
  border-color: #10b981;
  color: #10b981;
}

.submit-btn {
  background: #10b981;
  color: white;
  border: none;
  padding: 12px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  margin-top: 10px;
  transition: all 0.3s ease;
}

.submit-btn:hover {
  background: #059669;
}

.submit-btn:disabled {
  background: #047857;
  cursor: not-allowed;
  opacity: 0.6;
}

.error-banner {
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: #fca5a5;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 14px;
  margin-top: 12px;
}

.success-banner {
  background: rgba(16, 185, 129, 0.15);
  border: 1px solid rgba(16, 185, 129, 0.3);
  color: #a7f3d0;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 14px;
  margin-top: 12px;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
