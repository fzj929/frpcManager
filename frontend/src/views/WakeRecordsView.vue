<template>
  <div class="wake-records-page">
    <div class="page-header">
      <h2>唤醒历史</h2>
      <el-button :icon="Refresh" :loading="loading" @click="loadLogs">刷新</el-button>
    </div>

    <el-card class="section-card">
      <el-table :data="logs" v-loading="loading" row-key="id" stripe>
        <el-table-column label="时间" min-width="170">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column prop="macName" label="主机名称" min-width="140" show-overflow-tooltip />
        <el-table-column prop="macAddress" label="MAC 地址" min-width="150" />
        <el-table-column prop="broadcastAddress" label="广播地址" min-width="130" />
        <el-table-column prop="port" label="端口" width="80" />
        <el-table-column label="来源" width="100">
          <template #default="{ row }">
            <el-tag :type="row.source === 'schedule' ? 'warning' : 'primary'">
              {{ row.source === 'schedule' ? '定时' : '手动' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="结果" width="90">
          <template #default="{ row }">
            <el-tag :type="row.success ? 'success' : 'danger'">
              {{ row.success ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="message" label="消息" min-width="160" show-overflow-tooltip />
        <el-table-column prop="username" label="用户" min-width="110" />
        <el-table-column prop="ipAddress" label="来源 IP" min-width="130" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="primary" :icon="SwitchButton" :loading="wakingId === row.id" @click="wakeLog(row.id)">
              再次唤醒
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @current-change="loadLogs"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, SwitchButton } from '@element-plus/icons-vue'
import { fetchWakeLogs, wakeFromLog } from '@/api'
import type { PagedResponse, WakeLog } from '@/types'
import { formatDateTime } from '@/utils/date'

const logs = ref<WakeLog[]>([])
const loading = ref(false)
const wakingId = ref<number | null>(null)
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)

async function loadLogs() {
  loading.value = true
  try {
    const res = await fetchWakeLogs(page.value, pageSize.value)
    const data = res.data as PagedResponse<WakeLog>
    logs.value = data.items
    total.value = data.total
  } catch {
    ElMessage.error('加载唤醒历史失败')
  } finally {
    loading.value = false
  }
}

function handleSizeChange() {
  page.value = 1
  loadLogs()
}

async function wakeLog(id: number) {
  wakingId.value = id
  try {
    const res = await wakeFromLog(id)
    ElMessage.success(res.data?.message ?? '魔术数据包已发送')
    page.value = 1
    await loadLogs()
  } catch (err: unknown) {
    const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? '唤醒失败'
    ElMessage.error(message)
  } finally {
    wakingId.value = null
  }
}

onMounted(loadLogs)
</script>

<style scoped>
.wake-records-page {
  max-width: 1400px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 12px;
}

.page-header h2 {
  margin: 0;
  color: #303133;
}

.section-card {
  border-radius: 8px;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 18px;
  overflow-x: auto;
}

@media (max-width: 768px) {
  .wake-records-page {
    max-width: none;
  }

  .page-header {
    margin-bottom: 14px;
  }

  .section-card :deep(.el-card__body) {
    overflow-x: auto;
  }

  .section-card :deep(.el-table) {
    min-width: 1120px;
  }
}
</style>
