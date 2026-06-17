<template>
  <div class="nutrition-chart glass-panel">
    <h2 class="panel-title">营养素分配图</h2>

    <div class="chart-container" v-if="plan">
      <div class="pie-chart-wrapper">
        <svg class="pie-chart" viewBox="0 0 100 100">
          <circle
            v-for="(segment, index) in chartSegments"
            :key="index"
            class="chart-segment"
            :class="segment.class"
            :stroke-dasharray="segment.dashArray"
            :stroke-dashoffset="segment.dashOffset"
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke-width="20"
          />
        </svg>
        <div class="chart-center">
          <span class="total-calories">{{ plan.target_calories }}</span>
          <span class="unit">kcal</span>
        </div>
      </div>

      <div class="legend">
        <div class="legend-item" v-for="item in legendItems" :key="item.name">
          <span class="legend-color" :class="item.class"></span>
          <span class="legend-name">{{ item.name }}</span>
          <span class="legend-value">{{ item.grams }}g</span>
          <span class="legend-calories">{{ item.calories }} kcal</span>
          <span class="legend-percent">{{ item.percent }}%</span>
        </div>
      </div>
    </div>

    <div class="empty-state" v-else>
      <p>暂无营养数据可展示</p>
    </div>

    <div class="water-intake" v-if="plan">
      <div class="water-icon">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2c0-3.32-2.67-7.25-8-11.8zm0 18c-3.35 0-6-2.57-6-6.2 0-2.34 1.95-5.44 6-9.14 4.05 3.7 6 6.79 6 9.14 0 3.63-2.65 6.2-6 6.2z"/>
        </svg>
      </div>
      <div class="water-info">
        <span class="water-label">建议每日饮水量</span>
        <span class="water-value">{{ waterIntake }} ml</span>
      </div>
    </div>

    <div class="meal-distribution" v-if="plan && mealsPerDay">
      <h3 class="section-title">每餐热量分配</h3>
      <div class="meal-bars">
        <div
          class="meal-bar-item"
          v-for="(meal, index) in mealDistribution"
          :key="index"
        >
          <span class="meal-label">{{ getMealLabel(index) }}</span>
          <div class="meal-bar-wrapper">
            <div
              class="meal-bar"
              :style="{ width: getMealBarWidth(meal) + '%' }"
            ></div>
          </div>
          <span class="meal-calories">{{ meal }} kcal</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface NutritionPlan {
  bmr: number
  tdee: number
  target_calories: number
  protein_grams: number
  fat_grams: number
  carbs_grams: number
}

const props = defineProps<{
  plan: NutritionPlan | null
  weightKg?: number
  mealsPerDay?: number
}>()

const legendItems = computed(() => {
  if (!props.plan) return []

  const proteinCalories = props.plan.protein_grams * 4
  const fatCalories = props.plan.fat_grams * 9
  const carbsCalories = props.plan.carbs_grams * 4
  const totalCalories = proteinCalories + fatCalories + carbsCalories

  return [
    {
      name: '蛋白质',
      class: 'protein',
      grams: props.plan.protein_grams,
      calories: proteinCalories,
      percent: Math.round((proteinCalories / totalCalories) * 100)
    },
    {
      name: '脂肪',
      class: 'fat',
      grams: props.plan.fat_grams,
      calories: fatCalories,
      percent: Math.round((fatCalories / totalCalories) * 100)
    },
    {
      name: '碳水化合物',
      class: 'carbs',
      grams: props.plan.carbs_grams,
      calories: carbsCalories,
      percent: Math.round((carbsCalories / totalCalories) * 100)
    }
  ]
})

const chartSegments = computed(() => {
  if (!props.plan) return []

  const proteinCalories = props.plan.protein_grams * 4
  const fatCalories = props.plan.fat_grams * 9
  const carbsCalories = props.plan.carbs_grams * 4
  const totalCalories = proteinCalories + fatCalories + carbsCalories

  const circumference = 2 * Math.PI * 40
  let currentOffset = 0

  const segments = [
    {
      class: 'protein',
      percent: (proteinCalories / totalCalories) * 100,
      dashArray: `${(proteinCalories / totalCalories) * circumference} ${circumference}`,
      dashOffset: -currentOffset
    }
  ]

  currentOffset += (proteinCalories / totalCalories) * circumference

  segments.push({
    class: 'fat',
    percent: (fatCalories / totalCalories) * 100,
    dashArray: `${(fatCalories / totalCalories) * circumference} ${circumference}`,
    dashOffset: -currentOffset
  })

  currentOffset += (fatCalories / totalCalories) * circumference

  segments.push({
    class: 'carbs',
    percent: (carbsCalories / totalCalories) * 100,
    dashArray: `${(carbsCalories / totalCalories) * circumference} ${circumference}`,
    dashOffset: -currentOffset
  })

  return segments
})

const waterIntake = computed(() => {
  if (!props.weightKg) return 0
  return Math.round(props.weightKg * 35)
})

const mealDistribution = computed(() => {
  if (!props.plan || !props.mealsPerDay) return []

  const targetCalories = props.plan.target_calories
  const mealsPerDay = props.mealsPerDay
  const baseCalories = Math.floor(targetCalories / mealsPerDay)
  const remainder = targetCalories - baseCalories * mealsPerDay

  const distribution: number[] = []
  for (let i = 0; i < mealsPerDay; i++) {
    distribution.push(baseCalories + (i < remainder ? 1 : 0))
  }

  return distribution
})

function getMealLabel(index: number): string {
  const labels = ['早餐', '午餐', '晚餐', '加餐1', '加餐2', '加餐3']
  return labels[index] || `第${index + 1}餐`
}

function getMealBarWidth(calories: number): number {
  if (!props.plan) return 0
  const maxCalories = Math.max(...mealDistribution.value, props.plan.target_calories)
  return Math.round((calories / maxCalories) * 100)
}
</script>

<style scoped>
.nutrition-chart {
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

.chart-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.pie-chart-wrapper {
  position: relative;
  width: 200px;
  height: 200px;
  margin: 0 auto;
}

.pie-chart {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.chart-segment {
  transition: stroke-dasharray 0.3s ease;
}

.chart-segment.protein {
  stroke: #3b82f6;
}

.chart-segment.fat {
  stroke: #f59e0b;
}

.chart-segment.carbs {
  stroke: #10b981;
}

.chart-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}

.total-calories {
  display: block;
  font-size: 28px;
  font-weight: 800;
  color: #10b981;
}

.unit {
  font-size: 14px;
  color: #94a3b8;
}

.legend {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.legend-color {
  width: 16px;
  height: 16px;
  border-radius: 4px;
}

.legend-color.protein {
  background: #3b82f6;
}

.legend-color.fat {
  background: #f59e0b;
}

.legend-color.carbs {
  background: #10b981;
}

.legend-name {
  flex: 1;
  color: #e2e8f0;
  font-size: 14px;
}

.legend-value,
.legend-calories,
.legend-percent {
  color: #94a3b8;
  font-size: 13px;
}

.legend-calories {
  width: 80px;
  text-align: right;
}

.legend-percent {
  width: 40px;
  text-align: right;
  font-weight: 600;
  color: #e2e8f0;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #64748b;
}

.water-intake {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 24px;
  padding: 16px;
  background: rgba(59, 130, 246, 0.1);
  border: 1px solid rgba(59, 130, 246, 0.2);
  border-radius: 12px;
}

.water-icon {
  width: 48px;
  height: 48px;
  color: #3b82f6;
}

.water-icon svg {
  width: 100%;
  height: 100%;
}

.water-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.water-label {
  font-size: 13px;
  color: #94a3b8;
}

.water-value {
  font-size: 24px;
  font-weight: 700;
  color: #3b82f6;
}

.meal-distribution {
  margin-top: 24px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #cbd5e1;
  margin: 0 0 16px 0;
}

.meal-bars {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.meal-bar-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.meal-label {
  width: 50px;
  font-size: 13px;
  color: #94a3b8;
}

.meal-bar-wrapper {
  flex: 1;
  background: rgba(15, 23, 42, 0.6);
  border-radius: 4px;
  height: 8px;
  overflow: hidden;
}

.meal-bar {
  height: 100%;
  background: #10b981;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.meal-calories {
  width: 80px;
  text-align: right;
  font-size: 13px;
  font-weight: 500;
  color: #e2e8f0;
}
</style>
