<template>
  <div class="dashboard-page">
    <!-- Top Header -->
    <header class="header">
      <div class="brand">
        <svg class="brand-logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
        </svg>
        <span class="brand-title">虚拟营养师服务系统</span>
      </div>
      <div class="user-profile">
        <span class="username">你好, {{ authUsername }}</span>
        <button class="logout-btn" @click="handleLogout">退出</button>
      </div>
    </header>

    <!-- Main Workspace -->
    <main class="main-content">
      <div class="workspace-grid">
        
        <!-- Left Panel: Input Assessment Form -->
        <section class="glass-panel panel form-panel">
          <h2 class="panel-title">生理指标与健康评估</h2>
          <form @submit.prevent="generatePlan" class="assessment-form">
            
            <div class="form-row">
              <div class="form-group flex-1">
                <label>性别</label>
                <div class="gender-selector">
                  <label class="gender-option" :class="{ active: input.gender === 'male' }">
                    <input type="radio" value="male" v-model="input.gender" class="hidden-radio" />
                    男
                  </label>
                  <label class="gender-option" :class="{ active: input.gender === 'female' }">
                    <input type="radio" value="female" v-model="input.gender" class="hidden-radio" />
                    女
                  </label>
                </div>
              </div>

              <div class="form-group flex-1">
                <label for="age">年龄 (岁)</label>
                <input type="number" id="age" v-model.number="input.age" min="1" max="120" required />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group flex-1">
                <label for="height">身高 (cm)</label>
                <input type="number" id="height" v-model.number="input.height_cm" min="50" max="250" step="0.1" required />
              </div>

              <div class="form-group flex-1">
                <label for="weight">体重 (kg)</label>
                <input type="number" id="weight" v-model.number="input.weight_kg" min="10" max="300" step="0.1" required />
              </div>
            </div>

            <div class="form-group">
              <label for="activity">日常活动水平</label>
              <select id="activity" v-model.number="input.activity_level">
                <option :value="1.2">极少运动（办公室久坐）</option>
                <option :value="1.375">轻度活动（每周1-3次轻量运动）</option>
                <option :value="1.55">中度活动（每周3-5次中等运动）</option>
                <option :value="1.725">重度活动（每周6-7次高强度运动）</option>
                <option :value="1.9">极重度活动（体力职业/专业运动训练）</option>
              </select>
            </div>

            <div class="form-group">
              <label for="goal">健康预设目标</label>
              <select id="goal" v-model="input.goal">
                <option value="cut">健康减脂 (热量赤字)</option>
                <option value="maintain">维持现状 (热量平衡)</option>
                <option value="bulk">强壮增肌 (热量盈余)</option>
              </select>
            </div>

            <button type="submit" class="submit-btn" :disabled="calculating">
              {{ calculating ? '正在计算中...' : '生成专属营养方案' }}
            </button>
          </form>
        </section>

        <!-- Right Panel: Recommendation Result -->
        <section class="glass-panel panel result-panel">
          <h2 class="panel-title">能量与三大营养素推荐</h2>
          
          <div v-if="currentPlan" class="result-container">
            <!-- Calorie Card -->
            <div class="calorie-summary">
              <div class="calorie-item">
                <span class="label">每日建议摄入</span>
                <span class="valueHighlight">{{ currentPlan.target_calories }} <span class="unit">kcal</span></span>
              </div>
              <div class="calorie-details">
                <div class="detail-item">
                  <span class="label">基础代谢率 (BMR)</span>
                  <span class="sub-val">{{ currentPlan.bmr }} kcal</span>
                </div>
                <div class="detail-item">
                  <span class="label">每日总消耗 (TDEE)</span>
                  <span class="sub-val">{{ currentPlan.tdee }} kcal</span>
                </div>
              </div>
            </div>

            <!-- Macros Split -->
            <div class="macros-split">
              <h3 class="section-title">三大营养素分配</h3>
              
              <div class="macro-bar-group">
                <div class="macro-label-row">
                  <span class="macro-name">蛋白质 (2.2g/kg)</span>
                  <span class="macro-value">{{ currentPlan.protein_grams }} 克 / {{ currentPlan.protein_grams * 4 }} kcal</span>
                </div>
                <div class="macro-bar-wrapper">
                  <div class="macro-bar protein-bar" :style="{ width: getMacroPercent(currentPlan.protein_grams * 4) + '%' }"></div>
                </div>
              </div>

              <div class="macro-bar-group">
                <div class="macro-label-row">
                  <span class="macro-name">脂肪 (1.0g/kg)</span>
                  <span class="macro-value">{{ currentPlan.fat_grams }} 克 / {{ currentPlan.fat_grams * 9 }} kcal</span>
                </div>
                <div class="macro-bar-wrapper">
                  <div class="macro-bar fat-bar" :style="{ width: getMacroPercent(currentPlan.fat_grams * 9) + '%' }"></div>
                </div>
              </div>

              <div class="macro-bar-group">
                <div class="macro-label-row">
                  <span class="macro-name">碳水化合物</span>
                  <span class="macro-value">{{ currentPlan.carbs_grams }} 克 / {{ currentPlan.carbs_grams * 4 }} kcal</span>
                </div>
                <div class="macro-bar-wrapper">
                  <div class="macro-bar carbs-bar" :style="{ width: getMacroPercent(currentPlan.carbs_grams * 4) + '%' }"></div>
                </div>
              </div>
            </div>

            <div class="action-row">
              <button class="export-btn" @click="exportReport(currentPlan)">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                导出营养报告
              </button>
            </div>
          </div>

          <div v-else class="empty-state">
            <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <p>请在左侧填写生理数据，并生成您的专属营养与能量分配方案。</p>
          </div>
        </section>
      </div>

      <!-- History Plans Panel -->
      <section class="glass-panel panel history-panel">
        <h2 class="panel-title">历史评估方案</h2>
        <div class="table-wrapper">
          <table class="history-table" v-if="historyPlans.length > 0">
            <thead>
              <tr>
                <th>时间</th>
                <th>性别</th>
                <th>年龄</th>
                <th>身高/体重</th>
                <th>目标</th>
                <th>建议摄入</th>
                <th>蛋白质</th>
                <th>脂肪</th>
                <th>碳水</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="plan in historyPlans" :key="plan.id">
                <td>{{ plan.date }}</td>
                <td>{{ plan.gender === 'male' ? '男' : '女' }}</td>
                <td>{{ plan.age }}岁</td>
                <td>{{ plan.height_cm }}cm / {{ plan.weight_kg }}kg</td>
                <td>{{ getGoalLabel(plan.goal) }}</td>
                <td class="text-highlight">{{ plan.target_calories }} kcal</td>
                <td>{{ plan.protein_grams }}g</td>
                <td>{{ plan.fat_grams }}g</td>
                <td>{{ plan.carbs_grams }}g</td>
                <td>
                  <div class="table-actions">
                    <button class="action-link text-btn" @click="selectPlan(plan)">查看</button>
                    <button class="action-link text-btn" @click="exportReport(plan)">导出</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <div v-else class="empty-history">
            暂无历史评估记录
          </div>
        </div>
      </section>
    </main>

    <!-- Report Modal -->
    <div v-if="showReportModal" class="modal-overlay" @click.self="closeReportModal">
      <div class="modal-content glass-panel">
        <h3 class="modal-title">营养评估报告</h3>
        <textarea class="report-textarea" readonly :value="generatedReportText"></textarea>
        <div class="modal-actions">
          <button class="submit-btn copy-btn" @click="copyReport">复制全文</button>
          <button class="logout-btn" @click="closeReportModal">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { invoke } from '@tauri-apps/api/core'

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

const router = useRouter()
const authUsername = ref('')
const authUserId = ref<number | null>(null)

const input = ref({
  gender: 'male',
  weight_kg: 70,
  height_cm: 175,
  age: 25,
  activity_level: 1.375,
  goal: 'maintain'
})

const currentPlan = ref<Plan | null>(null)
const historyPlans = ref<Plan[]>([])
const calculating = ref(false)

// Report Modal State
const showReportModal = ref(false)
const generatedReportText = ref('')

function closeReportModal() {
  showReportModal.value = false
  generatedReportText.value = ''
}

async function copyReport() {
  try {
    await navigator.clipboard.writeText(generatedReportText.value)
    alert('报告已成功复制到剪贴板！')
  } catch (err) {
    alert('复制失败，请手动选择文本复制。')
  }
}

onMounted(() => {
  const storedUserId = localStorage.getItem('auth_user_id')
  const storedUsername = localStorage.getItem('auth_username')
  
  if (!storedUserId || !storedUsername) {
    router.push('/login')
    return
  }

  authUserId.value = parseInt(storedUserId, 10)
  authUsername.value = storedUsername
  
  fetchHistory()
})

async function fetchHistory() {
  if (authUserId.value === null) return
  try {
    const list = await invoke<Plan[]>('get_history_plans', { userId: authUserId.value })
    historyPlans.value = list
    if (list.length > 0 && !currentPlan.value) {
      currentPlan.value = list[0]
    }
  } catch (err) {
    console.error('Failed to load history', err)
  }
}

async function generatePlan() {
  if (authUserId.value === null) return
  calculating.value = true
  try {
    const response = await invoke<Plan>('save_nutrition_plan', {
      userId: authUserId.value,
      input: {
        gender: input.value.gender,
        weight_kg: input.value.weight_kg,
        height_cm: input.value.height_cm,
        age: input.value.age,
        activity_level: input.value.activity_level,
        goal: input.value.goal
      }
    })
    currentPlan.value = response
    await fetchHistory()
  } catch (err) {
    alert('计算失败: ' + err)
  } finally {
    calculating.value = false
  }
}

function selectPlan(plan: Plan) {
  currentPlan.value = plan
  // Populate form with this plan's inputs
  input.value.gender = plan.gender
  input.value.weight_kg = plan.weight_kg
  input.value.height_cm = plan.height_cm
  input.value.age = plan.age
  input.value.activity_level = plan.activity_level
  input.value.goal = plan.goal
  
  // Scroll to top to see the loaded plan
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function exportReport(plan: Plan) {
  try {
    // Make sure we have a valid date/id if it's missing (e.g. from newly generated plan)
    const exportPlan = {
      ...plan,
      id: plan.id || 0,
      date: plan.date || new Date().toISOString().replace('T', ' ').substring(0, 19),
      gender: plan.gender || input.value.gender,
      weight_kg: plan.weight_kg || input.value.weight_kg,
      height_cm: plan.height_cm || input.value.height_cm,
      age: plan.age || input.value.age,
      activity_level: plan.activity_level || input.value.activity_level,
      goal: plan.goal || input.value.goal
    }

    const reportText = await invoke<string>('export_nutrition_report', { plan: exportPlan })
    
    // Instead of blob download which is blocked in Tauri webview without plugins,
    // we show it in a modal so the user can view and copy it.
    generatedReportText.value = reportText
    showReportModal.value = true
  } catch (err) {
    alert('生成报表失败: ' + err)
  }
}

function getMacroPercent(calories: number): number {
  if (!currentPlan.value) return 0
  const total = (currentPlan.value.protein_grams * 4) + (currentPlan.value.fat_grams * 9) + (currentPlan.value.carbs_grams * 4)
  if (total === 0) return 0
  return Math.round((calories / total) * 100)
}

function getGoalLabel(goal: string): string {
  switch (goal) {
    case 'cut': return '减脂'
    case 'bulk': return '增肌'
    default: return '维持'
  }
}

function handleLogout() {
  localStorage.removeItem('auth_user_id')
  localStorage.removeItem('auth_username')
  router.push('/login')
}
</script>

<style scoped>
.dashboard-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: #0b0f19;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: rgba(15, 23, 42, 0.8);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand-logo {
  width: 28px;
  height: 28px;
  color: #10b981;
}

.brand-title {
  font-size: 18px;
  font-weight: 700;
  color: #f8fafc;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 16px;
}

.username {
  font-size: 14px;
  color: #94a3b8;
}

.logout-btn {
  background: transparent;
  border: 1px solid rgba(239, 68, 68, 0.4);
  color: #f87171;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.logout-btn:hover {
  background: rgba(239, 68, 68, 0.1);
  border-color: #ef4444;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

.workspace-grid {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 24px;
}

@media (max-width: 900px) {
  .workspace-grid {
    grid-template-columns: 1fr;
  }
}

.panel {
  padding: 24px;
  display: flex;
  flex-direction: column;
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

.gender-selector {
  display: flex;
  gap: 12px;
}

.gender-option {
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

.gender-option.active {
  border-color: #10b981;
  color: #10b981;
  background: rgba(16, 185, 129, 0.05);
}

.hidden-radio {
  display: none;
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

/* Result Section */
.result-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.calorie-summary {
  background: rgba(16, 185, 129, 0.05);
  border: 1px solid rgba(16, 185, 129, 0.15);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.calorie-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.calorie-item .label {
  font-size: 13px;
  color: #94a3b8;
  margin-bottom: 4px;
}

.valueHighlight {
  font-size: 36px;
  font-weight: 800;
  color: #10b981;
}

.valueHighlight .unit {
  font-size: 16px;
  font-weight: 500;
  color: #94a3b8;
}

.calorie-details {
  display: flex;
  justify-content: space-around;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  padding-top: 12px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.detail-item .label {
  font-size: 11px;
  color: #64748b;
  margin-bottom: 2px;
}

.sub-val {
  font-size: 14px;
  font-weight: 600;
  color: #e2e8f0;
}

.macros-split {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #cbd5e1;
  margin: 0;
}

.macro-bar-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.macro-label-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
}

.macro-name {
  color: #94a3b8;
}

.macro-value {
  color: #f1f5f9;
  font-weight: 500;
}

.macro-bar-wrapper {
  background: rgba(15, 23, 42, 0.6);
  border-radius: 4px;
  height: 8px;
  overflow: hidden;
}

.macro-bar {
  height: 100%;
  border-radius: 4px;
}

.protein-bar {
  background: #3b82f6;
}

.fat-bar {
  background: #f59e0b;
}

.carbs-bar {
  background: #10b981;
}

.action-row {
  display: flex;
  justify-content: flex-end;
}

.export-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #e2e8f0;
  padding: 10px 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.export-btn:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: #10b981;
}

.icon {
  width: 16px;
  height: 16px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  text-align: center;
  color: #64748b;
  padding: 40px;
}

.empty-icon {
  width: 48px;
  height: 48px;
  margin-bottom: 16px;
}

/* History Section */
.history-panel {
  margin-top: 8px;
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
}

.history-table td {
  color: #cbd5e1;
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

.empty-history {
  text-align: center;
  padding: 30px;
  color: #64748b;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  width: 90%;
  max-width: 600px;
  background: rgba(15, 23, 42, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 24px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
}

.modal-title {
  margin: 0;
  color: #f1f5f9;
  font-size: 18px;
  border-left: 4px solid #10b981;
  padding-left: 10px;
}

.report-textarea {
  width: 100%;
  height: 400px;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 16px;
  color: #e2e8f0;
  font-family: monospace;
  font-size: 14px;
  line-height: 1.5;
  resize: none;
  outline: none;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.copy-btn {
  margin-top: 0;
  padding: 8px 16px;
}
</style>
