<template>
  <div class="history-panel">
    <h3>Your Growth History</h3>
    
    <div v-if="loading" style="text-align: center; padding: 2rem;">
      <div class="spinner"></div>
      <p style="margin-top: 1rem; color: #94a3b8;">Loading history...</p>
    </div>
    
    <div v-else-if="history.length === 0" class="glass-panel" style="text-align: center;">
      <p style="color: #94a3b8;">You haven't logged any activities yet.</p>
      <p style="font-size: 0.875rem; margin-top: 0.5rem;">Start by logging your first habit above!</p>
    </div>
    
    <div v-else class="habit-list">
      <div v-for="item in history" :key="item.id" class="habit-item">
        <div class="habit-header">
          <span class="habit-activity">{{ item.activity }}</span>
          <span class="habit-date">{{ formatDate(item.created_at) }}</span>
        </div>
        
        <div v-if="item.advice" class="ai-advice">
          <div class="ai-label">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a2 2 0 0 1 2 2c0 1.1-.9 2-2 2s-2-.9-2-2a2 2 0 0 1 2-2z"></path><path d="M19 8a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-1.4a2 2 0 0 0-1.6.8L14 21.6a2 2 0 0 1-3.2 0L8.8 18.8a2 2 0 0 0-1.6-.8H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h1.4a2 2 0 0 0 1.6-.8L10 2.4a2 2 0 0 1 3.2 0L15.2 5.2a2 2 0 0 0 1.6.8H19z"></path></svg>
            AI Advisor
          </div>
          {{ item.advice }}
        </div>
        <div v-else class="ai-advice" style="color: #94a3b8; font-style: italic;">
          No advice generated.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  history: {
    type: Array,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const formatDate = (dateString) => {
  const options = { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }
  return new Date(dateString).toLocaleDateString(undefined, options)
}
</script>

<style scoped>
.history-panel {
  margin-top: 2rem;
}
</style>
