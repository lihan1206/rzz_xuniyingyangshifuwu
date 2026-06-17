<template>
  <div class="history-table-container glass-panel">
    <h2 class="panel-title">历史评估方案</h2>

    <div class="table-controls">
      <div class="search-box">
        <input
          type="text"
          v-model="searchQuery"
          placeholder="搜索历史记录..."
          class="search-input"
        />
      </div>

      <div class="filter-controls">
        <select v-model="filterGoal" class="filter-select">
          <option value="">全部目标</option>
          <option value="cut">减脂</option>
          <option value="maintain">维持</option>
          <option value="bulk">增肌</option>
        </select>

        <select v-model="sortOrder" class="filter-select">
          <option value="desc">最新在前</option>
          <option value="asc">最旧在前</option>
        </select>
      </div>
    </div>

    <div class="table-wrapper">
      <table class="history-table" v-if="filteredPlans.length > 0">
        <thead>
          <tr>
            <th @click="sortBy('date')" class="sortable">
              时间
              <span v-if="sortField === 'date'" class="sort-indicator">
                {{ sortOrder === 'asc' ? '↑' : '↓' }}
              </span>
            </th>
            <th>性别</th>
            <th @click="sortBy('age')" class="sortable">
              年龄
              <span v-if="sortField === 'age'" class="sort-indicator">
                {{ sortOrder === 'asc' ? '↑' : '↓' }}
              </span>
            </th>
            <th>身高/体重</th>
            <th>目标</th>
            <th @click="sortBy('target_calories')" class="sortable">
              建议摄入
              <span v-if="sortField === 'target_calories'" class="sort-indicator">
                {{ sortOrder === 'asc' ? '↑' : '↓' }}
              </span>
            </th>
            <th>蛋白质</th>
            <th>脂肪</th>
            <th>碳水</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="plan in paginatedPlans" :key="plan.id">
            <td>{{ formatDate(plan.date) }}</td>
            <td>{{ plan.gender === 'male' ? '男' : '女' }}</td>
            <td>{{ plan.age }}岁</td>
            <td>{{ plan.height_cm }}cm / {{ plan.weight_kg }}kg</td>
            <td>
              <span :class="['goal-badge', `goal-${plan.goal}`]">
                {{ getGoalLabel(plan.goal) }}
              </span>
            </td>
            <td class="text-highlight">{{ plan.target_calories }} kcal</td>
            <td>{{ plan.protein_grams }}g</td>
            <td>{{ plan.fat_grams }}g</td>
            <td>{{ plan.carbs_grams }}g</td>
            <td>
              <div class="table-actions">
                <button class="action-link text-btn" @click="handleView(plan)">
                  查看
                </button>
                <button class="action-link text-btn" @click="handleExport(plan)">
                  导出
                </button>
                <button class="action-link text-btn delete-btn" @click="handleDelete(plan)">
                  删除
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-else class="empty-history">
        <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <p>{{ searchQuery || filterGoal ? '没有找到符合条件的记录' : '暂无历史评估记录' }}</p>
      </div>
    </div>

    <div class="pagination" v-if="filteredPlans.length > pageSize">
      <button
        class="page-btn"
        :disabled="currentPage === 1"
        @click="currentPage--"
      >
        上一页
      </button>
      <span class="page-info">
        第 {{ currentPage }} / {{ totalPages }} 页
      </span>
      <button
        class="page-btn"
        :disabled="currentPage === totalPages"
        @click="currentPage++"
      >
        下一页
      </button>
    </div>

    <div class="summary-stats" v-if="filteredPlans.length > 0">
      <div class="stat-item">
        <span class="stat-label">总记录数</span>
        <span class="stat-value">{{ filteredPlans.length }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">平均摄入</span>
        <span class="stat-value">{{ averageCalories }} kcal</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">目标分布</span>
        <span class="stat-value">
          减脂{{ getGoalStats('cut') }} / 维持{{ getGoalStats('maintain') }} / 增肌{{ getGoalStats('bulk') }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

interface Plan {
  id?: number
  date?: string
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

const props = defineProps<{
  plans: Plan[]
}>()

const emit = defineEmits<{
  view: [plan: Plan]
  export: [plan: Plan]
  delete: [plan: Plan]
}>()

const searchQuery = ref('')
const filterGoal = ref('')
const sortField = ref<keyof Plan>('date')
const sortOrder = ref<'asc' | 'desc'>('desc')
const currentPage = ref(1)
const pageSize = 10

const filteredPlans = computed(() => {
  let result = [...props.plans]

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(plan =>
      plan.date?.toLowerCase().includes(query) ||
      plan.gender.toLowerCase().includes(query) ||
      plan.goal.toLowerCase().includes(query)
    )
  }

  if (filterGoal.value) {
    result = result.filter(plan => plan.goal === filterGoal.value)
  }

  result.sort((a, b) => {
    const aVal = a[sortField.value]
    const bVal = b[sortField.value]
    if (aVal === undefined || bVal === undefined) return 0
    if (aVal < bVal) return sortOrder.value === 'asc' ? -1 : 1
    if (aVal > bVal) return sortOrder.value === 'asc' ? 1 : -1
    return 0
  })

  return result
})

const totalPages = computed(() => Math.ceil(filteredPlans.value.length / pageSize))

const paginatedPlans = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredPlans.value.slice(start, start + pageSize)
})

const averageCalories = computed(() => {
  if (filteredPlans.value.length === 0) return 0
  const sum = filteredPlans.value.reduce((acc, plan) => acc + plan.target_calories, 0)
  return Math.round(sum / filteredPlans.value.length)
})

watch([searchQuery, filterGoal], () => {
  currentPage.value = 1
})

function sortBy(field: keyof Plan) {
  if (sortField.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortOrder.value = 'desc'
  }
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function getGoalLabel(goal: string): string {
  switch (goal) {
    case 'cut': return '减脂'
    case 'bulk': return '增肌'
    default: return '维持'
  }
}

function getGoalStats(goal: string): number {
  return props.plans.filter(plan => plan.goal === goal).length
}

function handleView(plan: Plan) {
  emit('view', plan)
}

function handleExport(plan: Plan) {
  emit('export', plan)
}

function handleDelete(plan: Plan) {
  if (confirm('确定要删除这条记录吗？')) {
    emit('delete', plan)
  }
}
</script>

<style scoped>
.history-table-container {
  padding: 24px;
  margin-top: 8px;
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

.table-controls {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
  gap: 12px;
}

.search-box {
  flex: 1;
}

.search-input {
  width: 100%;
  padding: 8px 12px;
  background: rgba(15, 23, 42, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 6px;
  color: #f1f5f9;
  font-size: 14px;
  outline: none;
}

.search-input:focus {
  border-color: #10b981;
}

.filter-controls {
  display: flex;
  gap: 8px;
}

.filter-select {
  padding: 8px 12px;
  background: rgba(15, 23, 42, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 6px;
  color: #f1f5f9;
  font-size: 14px;
  outline: none;
  cursor: pointer;
}

.table-wrapper {
  overflow-x: auto;
}

.history-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 13px;
}

.history-table th,
.history-table td {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.history-table th {
  color: #64748b;
  font-weight: 500;
  white-space: nowrap;
}

.history-table th.sortable {
  cursor: pointer;
  user-select: none;
}

.history-table th.sortable:hover {
  color: #94a3b8;
}

.sort-indicator {
  margin-left: 4px;
  color: #10b981;
}

.history-table td {
  color: #cbd5e1;
}

.goal-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.goal-cut {
  background: rgba(239, 68, 68, 0.15);
  color: #fca5a5;
}

.goal-maintain {
  background: rgba(59, 130, 246, 0.15);
  color: #93c5fd;
}

.goal-bulk {
  background: rgba(16, 185, 129, 0.15);
  color: #a7f3d0;
}

.text-highlight {
  color: #10b981 !important;
  font-weight: 600;
}

.table-actions {
  display: flex;
  gap: 12px;
}

.text-btn {
  background: none;
  border: none;
  color: #3b82f6;
  cursor: pointer;
  padding: 0;
  font-size: 13px;
}

.text-btn:hover {
  text-decoration: underline;
}

.delete-btn {
  color: #ef4444;
}

.empty-history {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: #64748b;
  text-align: center;
}

.empty-icon {
  width: 48px;
  height: 48px;
  margin-bottom: 16px;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 20px;
}

.page-btn {
  background: rgba(15, 23, 42, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #e2e8f0;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.page-btn:hover:not(:disabled) {
  border-color: #10b981;
  color: #10b981;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  color: #94a3b8;
  font-size: 14px;
}

.summary-stats {
  display: flex;
  justify-content: space-around;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-label {
  font-size: 12px;
  color: #64748b;
}

.stat-value {
  font-size: 14px;
  font-weight: 600;
  color: #e2e8f0;
}
</style>
